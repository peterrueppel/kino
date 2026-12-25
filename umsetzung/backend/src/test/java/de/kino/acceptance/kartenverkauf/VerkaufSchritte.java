package de.kino.acceptance.kartenverkauf;

import static de.kino.Zeiten.tag;
import static de.kino.Zeiten.zeit;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.kino.kartenverkauf.application.port.in.Belegungsplan;
import de.kino.kartenverkauf.application.port.in.BelegungsplanAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.BestuhlungErgaenzenCommand;
import de.kino.kartenverkauf.application.port.in.KaufAbbrechenCommand;
import de.kino.kartenverkauf.application.port.in.KaufAbschliessenCommand;
import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.application.port.in.KinokartenAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.KinokartenZurueckgebenCommand;
import de.kino.kartenverkauf.application.port.in.PlaetzeVorschlagenQuery;
import de.kino.kartenverkauf.application.port.in.PlatzBelegung;
import de.kino.kartenverkauf.application.port.in.SaalUebernehmenCommand;
import de.kino.kartenverkauf.application.port.in.ReservierungAnsicht;
import de.kino.kartenverkauf.application.port.in.SitzplaetzeReservierenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungSchliessenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungUebernehmenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungZumVerkauf;
import de.kino.kartenverkauf.application.port.in.VorstellungenZumVerkaufAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.Vorstellungsauslastung;
import de.kino.kartenverkauf.application.port.in.VorstellungsauslastungAnzeigenQuery;
import de.kino.kartenverkauf.domain.model.Altersfreigabe;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Bestuhlung;
import de.kino.kartenverkauf.domain.model.EMail;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.Kartenstatus;
import de.kino.kartenverkauf.domain.model.PlatzStatus;
import de.kino.kartenverkauf.domain.model.Reihe;
import de.kino.kartenverkauf.domain.model.SaalId;
import de.kino.kartenverkauf.domain.model.Saalplan;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.Vertriebsweg;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.kartenverkauf.domain.model.VorstellungNichtBuchbar;
import de.kino.kartenverkauf.domain.model.Zahlungsart;
import de.kino.shared.domain.Ortszeit;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;

/** Sitzplätze stehen in den Szenarien als Reihe/Nummer. */
public class VerkaufSchritte {

    private static final String E_MAIL = "besuch@example.org";

    private final VerkaufWelt welt;
    private final SaalId saal = SaalId.neu();
    private VorstellungId vorstellung;
    private Belegungsplan plan;
    private List<VorstellungZumVerkauf> anDerKasse;
    private List<Vorstellungsauslastung> auslastung;
    private List<Sitzplatz> ausgewaehlt;
    private List<Sitzplatz> vorschlag;
    private ReservierungAnsicht reservierung;
    private Auftragsnummer auftrag;

    public VerkaufSchritte(VerkaufWelt welt) {
        this.welt = welt;
    }

    @Angenommen("im Verkauf ist die Vorstellung {string} am {string} mit {int} Reihen zu {int} Plätzen für {string} Euro")
    public void imVerkauf(String titel, String beginn, int reihen, int plaetze, String preis) {
        saalplanGilt(reihen, plaetze, "01.01.2027");
        uebernimm(titel, beginn, preis);
    }

    @Angenommen("der Saalplan mit {int} Reihen zu {int} Plätzen gilt im Verkauf ab {string}")
    public void saalplanGilt(int reihen, int plaetze, String ab) {
        welt.aenderungen.saalUebernehmen(new SaalUebernehmenCommand(saal, bestuhlung(reihen, plaetze, ab)));
    }

    @Angenommen("der Saalplan mit {int} Reihen zu {int} Plätzen gilt nach einem Umbau ab {string}")
    public void nachUmbau(int reihen, int plaetze, String ab) {
        welt.aenderungen.bestuhlungErgaenzen(new BestuhlungErgaenzenCommand(saal, bestuhlung(reihen, plaetze, ab)));
    }

    @Wenn("die Vorstellung {string} am {string} in den Verkauf kommt")
    public void kommtInDenVerkauf(String titel, String beginn) {
        welt.ablauf.versuche(() -> uebernimm(titel, beginn, "11.00"));
    }

    @Angenommen("die Sitzplätze {string} sind reserviert")
    public void sindReserviert(String plaetze) {
        reserviere(plaetze(plaetze));
    }

    @Angenommen("die Sitzplätze {string} sind verkauft")
    public void sindVerkauft(String plaetze) {
        kaufe(reserviere(plaetze(plaetze)), Vertriebsweg.ONLINE, Zahlungsart.UNBAR, E_MAIL);
    }

    @Angenommen("der Kinobesucher hat die Sitzplätze {string} ausgewählt")
    public void hatAusgewaehlt(String plaetze) {
        ausgewaehlt = plaetze(plaetze);
    }

    @Angenommen("der Kinobesucher hat die Sitzplätze {string} für sich reserviert")
    public void hatFuerSichReserviert(String plaetze) {
        reservierung = reserviere(plaetze(plaetze));
    }

    @Angenommen("der Kinobesucher hat die Sitzplätze {string} online gekauft")
    public void hatOnlineGekauft(String plaetze) {
        auftrag = kaufe(reserviere(plaetze(plaetze)), Vertriebsweg.ONLINE, Zahlungsart.UNBAR, E_MAIL);
    }

    @Angenommen("der Kinobesucher hat die Sitzplätze {string} bar an der Kasse gekauft")
    public void hatBarGekauft(String plaetze) {
        auftrag = kaufe(reserviere(plaetze(plaetze)), Vertriebsweg.KASSE, Zahlungsart.BAR, null);
    }

    @Angenommen("das Bezahlsystem lehnt Zahlungen ab")
    public void lehntAb() {
        welt.lehntAb = true;
    }

    @Angenommen("die Vorstellung ist abgesetzt")
    @Wenn("die Vorstellung abgesetzt wird")
    public void abgesetzt() {
        welt.aenderungen.vorstellungSchliessen(new VorstellungSchliessenCommand(vorstellung));
    }

    @Wenn("der Kassenmitarbeiter die Kasse öffnet")
    public void oeffnetKasse() {
        zeigeKasse(Ortszeit.tagVon(welt.ablauf.uhr.instant()));
    }

    @Wenn("der Kassenmitarbeiter die Vorstellungen am {string} ansieht")
    public void siehtTagAn(String tag) {
        zeigeKasse(tag(tag));
    }

    @Dann("zeigt die Kasse {string} um {string} mit {int} Prozent Auslastung")
    public void zeigtMitAuslastung(String titel, String uhrzeit, int prozent) {
        VorstellungZumVerkauf v = anDerKasse(titel);
        assertThat(v.beginn().atZone(Ortszeit.ZONE).toLocalTime()).hasToString(uhrzeit);
        assertThat(v.auslastungProzent()).isEqualTo(prozent);
        assertThat(v.saalName()).isEqualTo("Saal 1");
        assertThat(v.altersfreigabe()).isEqualTo(Altersfreigabe.FSK16);
    }

    @Dann("zeigt die Kasse keine Vorstellungen")
    public void zeigtKeine() {
        assertThat(anDerKasse).isEmpty();
    }

    @Dann("wird {string} an der Kasse verkauft")
    public void wirdVerkauft(String titel) {
        assertThat(anDerKasse(titel).buchbar()).isTrue();
    }

    @Dann("wird {string} an der Kasse nicht mehr verkauft")
    public void wirdNichtMehrVerkauft(String titel) {
        assertThat(anDerKasse(titel).buchbar()).isFalse();
        assertThatThrownBy(() -> reserviere(plaetze("1/1"))).isInstanceOf(VorstellungNichtBuchbar.class);
    }

    @Dann("ist {string} an der Kasse ausgebucht")
    public void istAusgebucht(String titel) {
        assertThat(anDerKasse(titel).auslastungProzent()).isEqualTo(100);
    }

    @Wenn("der Kinobesucher die Auslastung der Kinowoche ab {string} ansieht")
    public void siehtAuslastungAn(String ab) {
        auslastung = welt.kinokartenKaufen.vorstellungsauslastungAnzeigen(new VorstellungsauslastungAnzeigenQuery(tag(ab)));
    }

    @Dann("sieht der Kinobesucher {string} mit {int} Prozent Auslastung")
    public void siehtAuslastung(String titel, int prozent) {
        assertThat(welt.vorstellungen.finde(vorstellung).orElseThrow().titel()).isEqualTo(titel);
        assertThat(auslastung).containsExactly(new Vorstellungsauslastung(vorstellung, prozent));
    }

    @Dann("sieht der Kinobesucher {string} als ausgebucht")
    public void siehtAusgebucht(String titel) {
        siehtAuslastung(titel, 100);
    }

    @Dann("sieht der Kinobesucher keine Auslastung")
    public void siehtKeineAuslastung() {
        assertThat(auslastung).isEmpty();
    }

    @Wenn("der Kinobesucher den Belegungsplan ansieht")
    public void ansehen() {
        plan = welt.kinokartenKaufen.belegungsplanAnzeigen(new BelegungsplanAnzeigenQuery(vorstellung));
    }

    @Wenn("der Kinobesucher sich {int} Sitzplätze vorschlagen lässt")
    public void vorschlagen(int anzahl) {
        vorschlag = welt.kinokartenKaufen.plaetzeVorschlagen(new PlaetzeVorschlagenQuery(vorstellung, anzahl));
    }

    @Wenn("der Kinobesucher die Sitzplätze {string} reserviert")
    public void reserviert(String plaetze) {
        welt.ablauf.versuche(() -> reservierung = reserviere(plaetze(plaetze)));
    }

    @Wenn("der Kinobesucher die ausgewählten Sitzplätze reserviert")
    public void reserviertAuswahl() {
        welt.ablauf.versuche(() -> reservierung = reserviere(ausgewaehlt));
    }

    @Wenn("der Kinobesucher online mit der E-Mail-Adresse {string} bezahlt")
    public void bezahltOnline(String email) {
        bezahle(Vertriebsweg.ONLINE, Zahlungsart.UNBAR, email);
    }

    @Wenn("der Kinobesucher online ohne E-Mail-Adresse bezahlen will")
    public void bezahltOhneEMail() {
        bezahle(Vertriebsweg.ONLINE, Zahlungsart.UNBAR, null);
    }

    @Wenn("der Kinobesucher online bar bezahlen will")
    public void bezahltOnlineBar() {
        bezahle(Vertriebsweg.ONLINE, Zahlungsart.BAR, E_MAIL);
    }

    @Wenn("der Kassenmitarbeiter an der Kasse bar kassiert")
    public void kassiertBar() {
        bezahle(Vertriebsweg.KASSE, Zahlungsart.BAR, null);
    }

    @Wenn("der Kinobesucher den Kauf abbricht")
    public void brichtAb() {
        welt.kinokartenKaufen.kaufAbbrechen(new KaufAbbrechenCommand(vorstellung, reservierung.reservierungId()));
    }

    @Wenn("der Kinobesucher seine Kinokarten ansieht")
    public void siehtSeineAn() {
        assertThat(meine()).isNotEmpty();
    }

    @Wenn("der Kinobesucher die Kinokarten zur Auftragsnummer {string} ansieht")
    public void siehtAn(String auftragsnummer) {
        welt.ablauf.versuche(() -> welt.kinokartenKaufen.kinokartenAnzeigen(
                new KinokartenAnzeigenQuery(new Auftragsnummer(auftragsnummer))));
    }

    @Wenn("der Kinobesucher die Kinokarte für {string} online zurückgibt")
    public void gibtZurueck(String platz) {
        welt.ablauf.versuche(() -> gibZurueck(platz, Vertriebsweg.ONLINE));
    }

    @Wenn("der Kassenmitarbeiter die Kinokarte für {string} an der Kasse zurücknimmt")
    public void nimmtZurueck(String platz) {
        welt.ablauf.versuche(() -> gibZurueck(platz, Vertriebsweg.KASSE));
    }

    @Angenommen("die Kinokarte für {string} ist schon zurückgegeben")
    public void istSchonZurueckgegeben(String platz) {
        gibZurueck(platz, Vertriebsweg.ONLINE);
    }

    @Wenn("das Kino abgelaufene Reservierungen aufhebt")
    public void hebtAuf() {
        welt.ueberwachung.abgelaufeneReservierungenAufheben();
    }

    @Dann("zeigt der Belegungsplan die Sitzplätze {string} als {string}")
    public void zeigtAls(String plaetze, String status) {
        assertThat(mitStatus(PlatzStatus.valueOf(status))).containsExactlyInAnyOrderElementsOf(plaetze(plaetze));
    }

    @Dann("zeigt der Belegungsplan {int} freie Sitzplätze")
    public void zeigtFreie(int anzahl) {
        assertThat(mitStatus(PlatzStatus.FREI)).hasSize(anzahl);
    }

    @Dann("ist die Vorstellung nicht mehr buchbar")
    public void nichtBuchbar() {
        assertThat(plan.buchbar()).isFalse();
    }

    @Dann("werden die Sitzplätze {string} vorgeschlagen")
    public void vorgeschlagen(String plaetze) {
        assertThat(vorschlag).isEqualTo(plaetze(plaetze));
    }

    @Dann("erhält er Kinokarten für die Sitzplätze {string} zum Gesamtpreis von {string} Euro")
    public void erhaelt(String plaetze, String preis) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(meine()).extracting(KinokarteAnsicht::sitzplatz).isEqualTo(plaetze(plaetze));
        assertThat(welt.vorstellungen.finde(vorstellung).orElseThrow().findeKauf(auftrag).orElseThrow().gesamtpreis())
                .isEqualTo(euro(preis));
    }

    @Dann("gehen {int} Kinokarten per E-Mail an {string}")
    public void perEMail(int anzahl, String email) {
        assertThat(welt.kinokartenGesendet).containsExactly(anzahl + " an " + email);
        assertThat(welt.bezahlt).hasSize(1);
    }

    @Dann("sind seine Kinokarten für die Sitzplätze {string} gültig")
    public void sindGueltig(String plaetze) {
        assertThat(meine()).filteredOn(k -> k.status() == Kartenstatus.GUELTIG)
                .extracting(KinokarteAnsicht::sitzplatz).isEqualTo(plaetze(plaetze));
    }

    @Dann("ist seine Kinokarte für {string} zurückgegeben")
    public void istZurueckgegeben(String platz) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(meine(platz).status()).isEqualTo(Kartenstatus.ZURUECKGEGEBEN);
        ansehen();
        assertThat(mitStatus(PlatzStatus.FREI)).contains(plaetze(platz).getFirst());
    }

    @Dann("erstattet das Bezahlsystem {string} Euro")
    public void erstattet(String betrag) {
        assertThat(welt.erstattet).containsExactly(euro(betrag));
    }

    @Dann("erfährt {string} per E-Mail von der Absetzung")
    public void erfaehrt(String email) {
        assertThat(welt.absetzungMitgeteilt).containsExactly(email);
    }

    @Dann("sind sie bis {string} für ihn reserviert")
    public void sindReserviertBis(String bis) {
        assertThat(reservierung.gueltigBis()).isEqualTo(zeit(bis));
    }

    @Dann("bleibt {int} Reservierung übrig")
    public void bleibtUebrig(int anzahl) {
        assertThat(welt.vorstellungen.finde(vorstellung).orElseThrow().reservierungen()).hasSize(anzahl);
    }

    private void uebernimm(String titel, String beginn, String preis) {
        VorstellungId id = VorstellungId.neu();
        welt.aenderungen.vorstellungUebernehmen(
                new VorstellungUebernehmenCommand(id, titel, zeit(beginn), saal, euro(preis), "Saal 1", Altersfreigabe.FSK16));
        vorstellung = id;
    }

    private void zeigeKasse(LocalDate tag) {
        anDerKasse = welt.kinokartenKaufen.vorstellungenZumVerkaufAnzeigen(new VorstellungenZumVerkaufAnzeigenQuery(tag));
    }

    private VorstellungZumVerkauf anDerKasse(String titel) {
        return anDerKasse.stream().filter(v -> v.titel().equals(titel)).findFirst().orElseThrow();
    }

    private ReservierungAnsicht reserviere(List<Sitzplatz> plaetze) {
        return welt.kinokartenKaufen.sitzplaetzeReservieren(new SitzplaetzeReservierenCommand(vorstellung, plaetze));
    }

    private Auftragsnummer kaufe(ReservierungAnsicht reservierung, Vertriebsweg weg, Zahlungsart zahlungsart,
            String email) {
        return welt.kinokartenKaufen.kaufAbschliessen(new KaufAbschliessenCommand(
                vorstellung, reservierung.reservierungId(), weg, zahlungsart, email == null ? null : new EMail(email)));
    }

    private void bezahle(Vertriebsweg weg, Zahlungsart zahlungsart, String email) {
        welt.ablauf.versuche(() -> auftrag = kaufe(reservierung, weg, zahlungsart, email));
    }

    private void gibZurueck(String platz, Vertriebsweg weg) {
        welt.kinokartenKaufen.kinokartenZurueckgeben(new KinokartenZurueckgebenCommand(
                vorstellung, auftrag, List.of(meine(platz).kartennummer()), weg));
    }

    private List<KinokarteAnsicht> meine() {
        return welt.kinokartenKaufen.kinokartenAnzeigen(new KinokartenAnzeigenQuery(auftrag));
    }

    private KinokarteAnsicht meine(String platz) {
        return meine().stream().filter(k -> k.sitzplatz().equals(plaetze(platz).getFirst())).findFirst().orElseThrow();
    }

    private List<Sitzplatz> mitStatus(PlatzStatus status) {
        return plan.plaetze().stream().filter(p -> p.status() == status).map(PlatzBelegung::sitzplatz).toList();
    }

    private static Bestuhlung bestuhlung(int reihen, int plaetze, String ab) {
        return new Bestuhlung(tag(ab), new Saalplan(IntStream.rangeClosed(1, reihen)
                .mapToObj(nummer -> new Reihe(String.valueOf(nummer), plaetze)).toList()));
    }

    private static List<Sitzplatz> plaetze(String text) {
        return Arrays.stream(text.split(",")).map(String::trim).filter(t -> !t.isEmpty()).map(t -> t.split("/"))
                .map(t -> new Sitzplatz(t[0], Long.parseLong(t[1]))).toList();
    }

    private static Geldbetrag euro(String betrag) {
        return new Geldbetrag(new BigDecimal(betrag), "EUR");
    }
}
