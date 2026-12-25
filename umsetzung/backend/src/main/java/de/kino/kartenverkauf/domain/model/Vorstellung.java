package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.ValidationException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Buchbare Vorstellung mit laufenden Reservierungen, Käufen und Kinokarten. */
public class Vorstellung extends AggregateRoot {

    public static final int HOECHSTENS_SITZPLAETZE = 10;
    private static final Duration GUELTIGKEIT_RESERVIERUNG = Duration.ofMinutes(10);
    private static final Duration RUECKGABEFRIST = Duration.ofHours(1);

    private final VorstellungId id;
    private final String titel;
    private final Instant beginn;
    private final Saalplan saalplan;
    private final Geldbetrag kartenpreis;
    private final String saalName;
    private final Altersfreigabe altersfreigabe;
    private Buchbarkeit buchbarkeit;
    private final List<Reservierung> reservierungen;
    private final List<Kauf> kaeufe;
    private final List<Kinokarte> kinokarten;

    private Vorstellung(VorstellungId id, String titel, Instant beginn, Saalplan saalplan, Geldbetrag kartenpreis,
            String saalName, Altersfreigabe altersfreigabe, Buchbarkeit buchbarkeit, List<Reservierung> reservierungen,
            List<Kauf> kaeufe, List<Kinokarte> kinokarten) {
        this.id = id;
        this.titel = titel;
        this.beginn = beginn;
        this.saalplan = saalplan;
        this.kartenpreis = kartenpreis;
        this.saalName = saalName;
        this.altersfreigabe = altersfreigabe;
        this.buchbarkeit = buchbarkeit;
        this.reservierungen = new ArrayList<>(reservierungen);
        this.kaeufe = new ArrayList<>(kaeufe);
        this.kinokarten = new ArrayList<>(kinokarten);
    }

    /**
     * Command VorstellungUebernehmen.
     *
     * @param altersfreigabe null bei Veranstaltungen ohne Film
     */
    public static Vorstellung vorstellungUebernehmen(VorstellungId id, String titel, Instant beginn, Saalplan saalplan,
            Geldbetrag kartenpreis, String saalName, Altersfreigabe altersfreigabe) {
        Vorstellung vorstellung = new Vorstellung(id, titel, beginn, saalplan, kartenpreis, saalName, altersfreigabe,
                Buchbarkeit.OFFEN, List.of(), List.of(), List.of());
        vorstellung.registriere(new VorstellungBuchbarGemacht(id));
        return vorstellung;
    }

    public static Vorstellung rekonstituieren(VorstellungId id, String titel, Instant beginn, Saalplan saalplan,
            Geldbetrag kartenpreis, String saalName, Altersfreigabe altersfreigabe, Buchbarkeit buchbarkeit,
            List<Reservierung> reservierungen, List<Kauf> kaeufe, List<Kinokarte> kinokarten) {
        return new Vorstellung(id, titel, beginn, saalplan, kartenpreis, saalName, altersfreigabe, buchbarkeit,
                reservierungen, kaeufe, kinokarten);
    }

    /** Command SitzplaetzeReservieren: beginnt einen Kauf und hält die Plätze 10 Minuten (INV-5). */
    public ReservierungId sitzplaetzeReservieren(List<Sitzplatz> sitzplaetze, Instant jetzt) {
        pruefeBuchbar(jetzt);
        pruefeAnzahl(sitzplaetze);
        pruefeImSaalplan(sitzplaetze);
        pruefeFrei(sitzplaetze, jetzt);
        Reservierung neue =
                new Reservierung(ReservierungId.neu(), sitzplaetze, jetzt.plus(GUELTIGKEIT_RESERVIERUNG));
        reservierungen.add(neue);
        registriere(new SitzplaetzeReserviert(id, neue.id(), neue.sitzplaetze(), neue.gueltigBis()));
        return neue.id();
    }

    /**
     * Command KaufAbschliessen.
     *
     * @param unbarBezahlen wird bei unbarer Zahlung erst aufgerufen, wenn alle Regeln erfüllt sind. false heißt abgelehnt,
     *     die Reservierung bleibt dann bestehen.
     */
    public Auftragsnummer kaufAbschliessen(ReservierungId reservierungId, Vertriebsweg vertriebsweg,
            Zahlungsart zahlungsart, EMail email, Instant jetzt, Predicate<Geldbetrag> unbarBezahlen) {
        pruefeBuchbar(jetzt);
        Reservierung reservierung = gueltigeReservierung(reservierungId, jetzt);
        pruefeZahlungsweg(vertriebsweg, zahlungsart);
        pruefeEMail(vertriebsweg, email);

        Geldbetrag gesamtpreis = kartenpreis.mal(reservierung.sitzplaetze().size());
        if (zahlungsart == Zahlungsart.UNBAR && !unbarBezahlen.test(gesamtpreis)) {
            throw new ZahlungAbgelehnt();
        }
        Kauf kauf = new Kauf(Auftragsnummer.neu(), vertriebsweg, zahlungsart, email, gesamtpreis, jetzt);
        // INV-9: Jede Kinokarte kostet den Kartenpreis der Vorstellung.
        List<Kinokarte> neue = reservierung.sitzplaetze().stream()
                .map(platz -> new Kinokarte(Kartennummer.neu(), kauf.auftragsnummer(), platz, kartenpreis,
                        Kartenstatus.GUELTIG))
                .toList();
        reservierungen.remove(reservierung);
        kaeufe.add(kauf);
        kinokarten.addAll(neue);
        registriere(new KinokartenVerkauft(id, kauf.auftragsnummer(),
                neue.stream().map(Kinokarte::alsVerkaufte).toList(), jetzt));
        return kauf.auftragsnummer();
    }

    /** Command KaufAbbrechen. Ist die Reservierung schon weg, gibt es nichts mehr zu tun. */
    public void kaufAbbrechen(ReservierungId reservierungId) {
        hebeAuf(r -> r.id().equals(reservierungId));
    }

    /** Command AbgelaufeneReservierungenAufheben. */
    public void abgelaufeneReservierungenAufheben(Instant jetzt) {
        hebeAuf(r -> !r.istGueltig(jetzt));
    }

    /** Command KinokartenZurueckgeben. Liefert, was auf dem Zahlungsweg des Kaufs zu erstatten ist. */
    public Erstattung kinokartenZurueckgeben(Auftragsnummer auftragsnummer, List<Kartennummer> kartennummern,
            Vertriebsweg vertriebsweg, Instant jetzt) {
        Kauf kauf = findeKauf(auftragsnummer).orElseThrow(AuftragUnbekannt::new);
        Set<Kartennummer> gewaehlt = new HashSet<>(kartennummern);
        if (gewaehlt.isEmpty()) {
            throw new ValidationException("Es ist keine Kinokarte angegeben");
        }
        pruefeRueckgabe(kauf, gewaehlt, jetzt);
        if (kauf.zahlungsart() == Zahlungsart.BAR && vertriebsweg != Vertriebsweg.KASSE) {
            throw new BarerstattungNurAnDerKasse();
        }
        return nimmZurueck(kauf, k -> gewaehlt.contains(k.kartennummer()));
    }

    /**
     * Command VorstellungSchliessen: beendet den Verkauf und nimmt unbar bezahlte Kinokarten zurück.
     * Bar bezahlte werden an der Kasse zurückgegeben. Eine Wiederholung ist unschädlich.
     */
    public List<Erstattung> vorstellungSchliessen() {
        if (buchbarkeit == Buchbarkeit.GESCHLOSSEN) {
            return List.of();
        }
        buchbarkeit = Buchbarkeit.GESCHLOSSEN;
        reservierungen.clear();
        registriere(new VorstellungGeschlossen(id));
        return kaeufe.stream()
                .filter(kauf -> kauf.zahlungsart() == Zahlungsart.UNBAR && !gueltigeKinokarten(kauf).isEmpty())
                .toList().stream()
                .map(kauf -> nimmZurueck(kauf, Kinokarte::istGueltig))
                .toList();
    }

    /** Zusammenhängende freie Plätze in einer Reihe, von hinten nach vorne gesucht. Leer, wenn es keine gibt. */
    public List<Sitzplatz> plaetzeVorschlagen(long anzahl, Instant jetzt) {
        if (anzahl < 1 || anzahl > HOECHSTENS_SITZPLAETZE) {
            throw new ValidationException("Die Anzahl liegt zwischen 1 und " + HOECHSTENS_SITZPLAETZE);
        }
        if (!istBuchbar(jetzt)) {
            return List.of();
        }
        Set<Sitzplatz> vergeben = vergebene(jetzt);
        for (Reihe reihe : saalplan.reihen().reversed()) {
            List<Sitzplatz> folge = new ArrayList<>();
            for (Sitzplatz platz : reihe.sitzplaetze()) {
                if (vergeben.contains(platz)) {
                    folge.clear();
                } else {
                    folge.add(platz);
                }
                if (folge.size() == anzahl) {
                    return List.copyOf(folge);
                }
            }
        }
        return List.of();
    }

    public boolean istBuchbar(Instant jetzt) {
        return buchbarkeit == Buchbarkeit.OFFEN && jetzt.isBefore(beginn);
    }

    public Set<Sitzplatz> reservierte(Instant jetzt) {
        return reservierungen.stream().filter(r -> r.istGueltig(jetzt)).flatMap(r -> r.sitzplaetze().stream())
                .collect(Collectors.toSet());
    }

    public Set<Sitzplatz> verkaufte() {
        return kinokarten.stream().filter(Kinokarte::istGueltig).map(Kinokarte::sitzplatz).collect(Collectors.toSet());
    }

    /**
     * Anteil verkaufter Plätze an allen Plätzen, ohne Reservierungen. Abgerundet, aber mindestens 1, sobald ein Platz
     * verkauft ist: 0 heißt nichts verkauft, 100 heißt ausgebucht.
     */
    public long auslastungProzent() {
        long verkauft = verkaufte().size();
        return verkauft == 0 ? 0 : Math.max(1, verkauft * 100 / saalplan.sitzplaetze().size());
    }

    public Optional<Kauf> findeKauf(Auftragsnummer auftragsnummer) {
        return kaeufe.stream().filter(kauf -> kauf.auftragsnummer().equals(auftragsnummer)).findFirst();
    }

    public List<Kinokarte> kinokartenZu(Auftragsnummer auftragsnummer) {
        return kinokarten.stream().filter(k -> k.auftragsnummer().equals(auftragsnummer)).toList();
    }

    private Set<Sitzplatz> vergebene(Instant jetzt) {
        return Stream.concat(reservierte(jetzt).stream(), verkaufte().stream()).collect(Collectors.toSet());
    }

    private List<Kinokarte> gueltigeKinokarten(Kauf kauf) {
        return kinokartenZu(kauf.auftragsnummer()).stream().filter(Kinokarte::istGueltig).toList();
    }

    /** INV-1: Ein Sitzplatz ist höchstens einer gültigen Reservierung oder einer gültigen Kinokarte zugeordnet. */
    private void pruefeFrei(List<Sitzplatz> sitzplaetze, Instant jetzt) {
        Set<Sitzplatz> vergeben = vergebene(jetzt);
        if (sitzplaetze.stream().anyMatch(vergeben::contains)) {
            throw new SitzplatzBereitsVergeben();
        }
    }

    /** INV-2: Jeder reservierte oder verkaufte Sitzplatz existiert im Saalplan der Vorstellung. */
    private void pruefeImSaalplan(List<Sitzplatz> sitzplaetze) {
        if (!new HashSet<>(saalplan.sitzplaetze()).containsAll(sitzplaetze)) {
            throw new SitzplatzUnbekannt();
        }
    }

    /** INV-3: Eine Reservierung umfasst 1 bis 10 Sitzplätze ohne Duplikate. */
    private static void pruefeAnzahl(List<Sitzplatz> sitzplaetze) {
        if (sitzplaetze.isEmpty() || sitzplaetze.size() > HOECHSTENS_SITZPLAETZE
                || new HashSet<>(sitzplaetze).size() < sitzplaetze.size()) {
            throw new UngueltigeAnzahlSitzplaetze();
        }
    }

    /** INV-4: Reserviert und verkauft wird nur, solange die Vorstellung OFFEN ist und noch nicht begonnen hat. */
    private void pruefeBuchbar(Instant jetzt) {
        if (!istBuchbar(jetzt)) {
            throw new VorstellungNichtBuchbar();
        }
    }

    /** INV-6: Ein Kauf wird nur mit einer gültigen Reservierung abgeschlossen und umfasst genau deren Plätze. */
    private Reservierung gueltigeReservierung(ReservierungId reservierungId, Instant jetzt) {
        return reservierungen.stream().filter(r -> r.id().equals(reservierungId) && r.istGueltig(jetzt)).findFirst()
                .orElseThrow(ReservierungAbgelaufen::new);
    }

    /** INV-7: Bar bezahlt wird nur an der KASSE. */
    private static void pruefeZahlungsweg(Vertriebsweg vertriebsweg, Zahlungsart zahlungsart) {
        if (zahlungsart == Zahlungsart.BAR && vertriebsweg != Vertriebsweg.KASSE) {
            throw new BarzahlungNurAnDerKasse();
        }
    }

    /** INV-8: Ein Kauf mit Vertriebsweg ONLINE hat eine E-Mail-Adresse, an der KASSE ist sie freiwillig. */
    private static void pruefeEMail(Vertriebsweg vertriebsweg, EMail email) {
        if (vertriebsweg == Vertriebsweg.ONLINE && email == null) {
            throw new EMailFehlt();
        }
    }

    /** INV-10: Zurückgegeben werden nur gültige Kinokarten, bis 1 Stunde vor Beginn; nach Absetzen ohne Frist. */
    private void pruefeRueckgabe(Kauf kauf, Set<Kartennummer> gewaehlt, Instant jetzt) {
        Set<Kartennummer> gueltige = gueltigeKinokarten(kauf).stream().map(Kinokarte::kartennummer)
                .collect(Collectors.toSet());
        if (!gueltige.containsAll(gewaehlt)) {
            throw new KinokarteNichtGueltig();
        }
        if (buchbarkeit == Buchbarkeit.OFFEN && jetzt.isAfter(beginn.minus(RUECKGABEFRIST))) {
            throw new RueckgabefristAbgelaufen();
        }
    }

    private Erstattung nimmZurueck(Kauf kauf, Predicate<Kinokarte> auswahl) {
        List<Kinokarte> zurueck = gueltigeKinokarten(kauf).stream().filter(auswahl).toList();
        kinokarten.replaceAll(k -> zurueck.contains(k) ? k.zurueckgegeben() : k);
        registriere(new KinokartenZurueckgegeben(id, kauf.auftragsnummer(),
                zurueck.stream().map(Kinokarte::alsVerkaufte).toList()));
        return new Erstattung(kauf.auftragsnummer(), kartenpreis.mal(zurueck.size()), kauf.zahlungsart());
    }

    private void hebeAuf(Predicate<Reservierung> auswahl) {
        List<ReservierungId> aufgehoben = reservierungen.stream().filter(auswahl).map(Reservierung::id).toList();
        if (!aufgehoben.isEmpty()) {
            reservierungen.removeIf(auswahl);
            registriere(new ReservierungenAufgehoben(id, aufgehoben));
        }
    }

    public VorstellungId id() {
        return id;
    }

    public String titel() {
        return titel;
    }

    public Instant beginn() {
        return beginn;
    }

    public Saalplan saalplan() {
        return saalplan;
    }

    public Geldbetrag kartenpreis() {
        return kartenpreis;
    }

    public String saalName() {
        return saalName;
    }

    /** null bei Veranstaltungen ohne Film. */
    public Altersfreigabe altersfreigabe() {
        return altersfreigabe;
    }

    public Buchbarkeit buchbarkeit() {
        return buchbarkeit;
    }

    public List<Reservierung> reservierungen() {
        return List.copyOf(reservierungen);
    }

    public List<Kauf> kaeufe() {
        return List.copyOf(kaeufe);
    }

    public List<Kinokarte> kinokarten() {
        return List.copyOf(kinokarten);
    }
}
