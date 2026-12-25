package de.kino.kartenverkauf.application.service;

import de.kino.kartenverkauf.application.port.in.Belegungsplan;
import de.kino.kartenverkauf.application.port.in.BelegungsplanAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.KaufAbbrechenCommand;
import de.kino.kartenverkauf.application.port.in.KaufAbschliessenCommand;
import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.application.port.in.KinokartenAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.KinokartenKaufen;
import de.kino.kartenverkauf.application.port.in.KinokartenZurueckgebenCommand;
import de.kino.kartenverkauf.application.port.in.PlaetzeVorschlagenQuery;
import de.kino.kartenverkauf.application.port.in.PlatzBelegung;
import de.kino.kartenverkauf.application.port.in.ReservierungAnsicht;
import de.kino.kartenverkauf.application.port.in.SitzplaetzeReservierenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungZumVerkauf;
import de.kino.kartenverkauf.application.port.in.VorstellungenZumVerkaufAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.Vorstellungsauslastung;
import de.kino.kartenverkauf.application.port.in.VorstellungsauslastungAnzeigenQuery;
import de.kino.kartenverkauf.application.port.out.Bezahlsystem;
import de.kino.kartenverkauf.application.port.out.Kinobesucherbenachrichtigung;
import de.kino.kartenverkauf.application.port.out.VerkaufsEreignisse;
import de.kino.kartenverkauf.application.port.out.VorstellungRepository;
import de.kino.kartenverkauf.domain.model.AuftragUnbekannt;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Buchbarkeit;
import de.kino.kartenverkauf.domain.model.Erstattung;
import de.kino.kartenverkauf.domain.model.PlatzStatus;
import de.kino.kartenverkauf.domain.model.Reservierung;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.kartenverkauf.domain.model.VorstellungUnbekannt;
import de.kino.kartenverkauf.domain.model.Zahlungsart;
import de.kino.shared.application.AggregatNichtGefunden;
import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class KinokartenKaufenService implements KinokartenKaufen {

    private static final int TAGE_EINER_KINOWOCHE = 7;

    private final VorstellungRepository vorstellungen;
    private final Bezahlsystem bezahlsystem;
    private final Kinobesucherbenachrichtigung benachrichtigung;
    private final VerkaufsEreignisse ereignisse;
    private final Clock uhr;

    public KinokartenKaufenService(VorstellungRepository vorstellungen, Bezahlsystem bezahlsystem,
            Kinobesucherbenachrichtigung benachrichtigung, VerkaufsEreignisse ereignisse, Clock uhr) {
        this.vorstellungen = vorstellungen;
        this.bezahlsystem = bezahlsystem;
        this.benachrichtigung = benachrichtigung;
        this.ereignisse = ereignisse;
        this.uhr = uhr;
    }

    @Override
    @Transactional(readOnly = true)
    public List<VorstellungZumVerkauf> vorstellungenZumVerkaufAnzeigen(VorstellungenZumVerkaufAnzeigenQuery query) {
        Instant jetzt = uhr.instant();
        return vorstellungen.findeAmTag(query.tag()).stream()
                .map(vorstellungen::finde)
                .flatMap(Optional::stream)
                .filter(v -> v.buchbarkeit() == Buchbarkeit.OFFEN)
                .sorted(Comparator.comparing(Vorstellung::beginn).thenComparing(Vorstellung::saalName)
                        .thenComparing(v -> v.id().value()))
                .map(v -> new VorstellungZumVerkauf(v.id(), v.titel(), v.beginn(), v.saalName(), v.altersfreigabe(),
                        v.kartenpreis(), v.istBuchbar(jetzt), v.auslastungProzent()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Vorstellungsauslastung> vorstellungsauslastungAnzeigen(VorstellungsauslastungAnzeigenQuery query) {
        Instant jetzt = uhr.instant();
        return query.ersterTag().datesUntil(query.ersterTag().plusDays(TAGE_EINER_KINOWOCHE))
                .flatMap(tag -> vorstellungen.findeAmTag(tag).stream())
                .map(vorstellungen::finde)
                .flatMap(Optional::stream)
                .filter(v -> v.istBuchbar(jetzt))
                .map(v -> new Vorstellungsauslastung(v.id(), v.auslastungProzent()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Belegungsplan belegungsplanAnzeigen(BelegungsplanAnzeigenQuery query) {
        Vorstellung v = vorstellungen.finde(query.vorstellungId()).orElseThrow(VorstellungUnbekannt::new);
        Instant jetzt = uhr.instant();
        Set<Sitzplatz> reservierte = v.reservierte(jetzt);
        Set<Sitzplatz> verkaufte = v.verkaufte();
        List<PlatzBelegung> plaetze = v.saalplan().sitzplaetze().stream()
                .map(platz -> new PlatzBelegung(platz, status(platz, reservierte, verkaufte)))
                .toList();
        return new Belegungsplan(v.id(), v.titel(), v.beginn(), v.istBuchbar(jetzt), v.kartenpreis(), plaetze);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sitzplatz> plaetzeVorschlagen(PlaetzeVorschlagenQuery query) {
        return vorstellungen.finde(query.vorstellungId()).orElseThrow(VorstellungUnbekannt::new)
                .plaetzeVorschlagen(query.anzahl(), uhr.instant());
    }

    @Override
    @Transactional
    public ReservierungAnsicht sitzplaetzeReservieren(SitzplaetzeReservierenCommand command) {
        Vorstellung vorstellung = lade(command.vorstellungId());
        Reservierung reservierung = vorstellung.sitzplaetzeReservieren(command.sitzplaetze(), uhr.instant());
        speichere(vorstellung);
        return new ReservierungAnsicht(reservierung.id(), reservierung.gueltigBis());
    }

    /** Der Zeitpunkt zu Beginn zählt. Die Sperre verhindert, dass die Reservierung während der Zahlung verloren geht. */
    @Override
    @Transactional
    public Auftragsnummer kaufAbschliessen(KaufAbschliessenCommand command) {
        Vorstellung vorstellung = lade(command.vorstellungId());
        Auftragsnummer auftragsnummer = vorstellung.kaufAbschliessen(command.reservierungId(), command.vertriebsweg(),
                command.zahlungsart(), command.email(), uhr.instant(), bezahlsystem::bezahlen);
        speichere(vorstellung);
        if (command.email() != null) {
            benachrichtigung.kinokartenSenden(command.email(), auftragsnummer, ansichten(vorstellung, auftragsnummer));
        }
        return auftragsnummer;
    }

    @Override
    @Transactional
    public void kaufAbbrechen(KaufAbbrechenCommand command) {
        Vorstellung vorstellung = lade(command.vorstellungId());
        vorstellung.kaufAbbrechen(command.reservierungId());
        speichere(vorstellung);
    }

    @Override
    @Transactional(readOnly = true)
    public List<KinokarteAnsicht> kinokartenAnzeigen(KinokartenAnzeigenQuery query) {
        return vorstellungen.findeZuAuftragsnummer(query.auftragsnummer())
                .flatMap(vorstellungen::finde)
                .map(vorstellung -> ansichten(vorstellung, query.auftragsnummer()))
                .orElseThrow(AuftragUnbekannt::new);
    }

    @Override
    @Transactional
    public void kinokartenZurueckgeben(KinokartenZurueckgebenCommand command) {
        Vorstellung vorstellung = lade(command.vorstellungId());
        Erstattung erstattung = vorstellung.kinokartenZurueckgeben(command.auftragsnummer(), command.kartennummern(),
                command.vertriebsweg(), uhr.instant());
        speichere(vorstellung);
        if (erstattung.zahlungsart() == Zahlungsart.UNBAR) {
            bezahlsystem.erstatten(erstattung.auftragsnummer(), erstattung.betrag());
        }
    }

    private static PlatzStatus status(Sitzplatz platz, Set<Sitzplatz> reservierte, Set<Sitzplatz> verkaufte) {
        if (verkaufte.contains(platz)) {
            return PlatzStatus.VERKAUFT;
        }
        return reservierte.contains(platz) ? PlatzStatus.RESERVIERT : PlatzStatus.FREI;
    }

    private static List<KinokarteAnsicht> ansichten(Vorstellung v, Auftragsnummer auftragsnummer) {
        return v.kinokartenZu(auftragsnummer).stream()
                .map(k -> new KinokarteAnsicht(k.kartennummer(), v.id(), v.titel(), v.beginn(), k.sitzplatz(), k.status()))
                .toList();
    }

    private Vorstellung lade(VorstellungId id) {
        return vorstellungen.finde(id).orElseThrow(() -> new AggregatNichtGefunden("Vorstellung", id.value()));
    }

    private void speichere(Vorstellung vorstellung) {
        vorstellungen.speichere(vorstellung);
        ereignisse.veroeffentliche(vorstellung.entnehmeEvents());
    }
}
