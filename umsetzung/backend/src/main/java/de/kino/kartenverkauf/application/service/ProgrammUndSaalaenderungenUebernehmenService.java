package de.kino.kartenverkauf.application.service;

import de.kino.kartenverkauf.application.port.in.BestuhlungErgaenzenCommand;
import de.kino.kartenverkauf.application.port.in.ProgrammUndSaalaenderungenUebernehmen;
import de.kino.kartenverkauf.application.port.in.SaalUebernehmenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungSchliessenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungUebernehmenCommand;
import de.kino.kartenverkauf.application.port.out.Bezahlsystem;
import de.kino.kartenverkauf.application.port.out.Kinobesucherbenachrichtigung;
import de.kino.kartenverkauf.application.port.out.SaalRepository;
import de.kino.kartenverkauf.application.port.out.VerkaufsEreignisse;
import de.kino.kartenverkauf.application.port.out.VorstellungRepository;
import de.kino.kartenverkauf.domain.model.Buchbarkeit;
import de.kino.kartenverkauf.domain.model.Kauf;
import de.kino.kartenverkauf.domain.model.Kinokarte;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.service.Saalplanauswahl;
import de.kino.shared.application.AggregatNichtGefunden;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Läuft nach dem Commit des auslösenden Kontexts, deshalb je Aufruf in einer eigenen Transaktion. */
@Service
public class ProgrammUndSaalaenderungenUebernehmenService implements ProgrammUndSaalaenderungenUebernehmen {

    private final SaalRepository saele;
    private final VorstellungRepository vorstellungen;
    private final Bezahlsystem bezahlsystem;
    private final Kinobesucherbenachrichtigung benachrichtigung;
    private final VerkaufsEreignisse ereignisse;
    private final Saalplanauswahl saalplanauswahl = new Saalplanauswahl();

    public ProgrammUndSaalaenderungenUebernehmenService(SaalRepository saele, VorstellungRepository vorstellungen,
            Bezahlsystem bezahlsystem, Kinobesucherbenachrichtigung benachrichtigung, VerkaufsEreignisse ereignisse) {
        this.saele = saele;
        this.vorstellungen = vorstellungen;
        this.bezahlsystem = bezahlsystem;
        this.benachrichtigung = benachrichtigung;
        this.ereignisse = ereignisse;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saalUebernehmen(SaalUebernehmenCommand command) {
        speichere(Saal.saalUebernehmen(command.saalId(), command.bestuhlung()));
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void bestuhlungErgaenzen(BestuhlungErgaenzenCommand command) {
        Saal saal = saele.finde(command.saalId())
                .orElseThrow(() -> new AggregatNichtGefunden("Saal", command.saalId().value()));
        saal.bestuhlungErgaenzen(command.bestuhlung());
        speichere(saal);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungUebernehmen(VorstellungUebernehmenCommand command) {
        if (vorstellungen.finde(command.vorstellungId()).isPresent()) {
            return;
        }
        speichere(Vorstellung.vorstellungUebernehmen(command.vorstellungId(), command.titel(), command.beginn(),
                saalplanauswahl.waehle(saele.finde(command.saalId()), command.beginn()), command.kartenpreis(),
                command.saalName(), command.altersfreigabe()));
    }

    /** Informiert alle Kinobesucher mit gültigen Kinokarten, auch wenn sie bar bezahlt haben. */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungSchliessen(VorstellungSchliessenCommand command) {
        vorstellungen.finde(command.vorstellungId()).ifPresent(vorstellung -> {
            List<Kauf> betroffene = vorstellung.kaeufe().stream()
                    .filter(kauf -> kauf.email() != null)
                    .filter(kauf -> vorstellung.kinokartenZu(kauf.auftragsnummer()).stream().anyMatch(Kinokarte::istGueltig))
                    .toList();
            boolean warOffen = vorstellung.buchbarkeit() == Buchbarkeit.OFFEN;
            vorstellung.vorstellungSchliessen().forEach(e -> bezahlsystem.erstatten(e.auftragsnummer(), e.betrag()));
            speichere(vorstellung);
            if (warOffen) {
                betroffene.forEach(kauf -> benachrichtigung.absetzungMitteilen(kauf.email(), kauf.auftragsnummer(),
                        vorstellung.titel(), vorstellung.beginn()));
            }
        });
    }

    private void speichere(Saal saal) {
        saele.speichere(saal);
        ereignisse.veroeffentliche(saal.entnehmeEvents());
    }

    private void speichere(Vorstellung vorstellung) {
        vorstellungen.speichere(vorstellung);
        ereignisse.veroeffentliche(vorstellung.entnehmeEvents());
    }
}
