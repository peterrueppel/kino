package de.kino.acceptance.abrechnung;

import static de.kino.Zeiten.tag;
import static de.kino.Zeiten.zeit;
import static org.assertj.core.api.Assertions.assertThat;

import de.kino.abrechnung.application.port.in.AbsetzungVermerkenCommand;
import de.kino.abrechnung.application.port.in.Auslastung;
import de.kino.abrechnung.application.port.in.AuslastungAnzeigenQuery;
import de.kino.abrechnung.application.port.in.Auswerten;
import de.kino.abrechnung.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.abrechnung.application.port.in.RueckgabeVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VerkaufVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VorstellungsabrechnungEroeffnenCommand;
import de.kino.abrechnung.application.port.in.WocheAbrechnen;
import de.kino.abrechnung.application.port.in.WochenabrechnungErstellenCommand;
import de.kino.abrechnung.application.service.AuswertenService;
import de.kino.abrechnung.application.service.InMemoryVorstellungsabrechnungRepository;
import de.kino.abrechnung.application.service.InMemoryWochenabrechnungRepository;
import de.kino.abrechnung.application.service.ProgrammUndVerkaeufeUebernehmenService;
import de.kino.abrechnung.application.service.WocheAbrechnenService;
import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.acceptance.Ablauf;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.IntStream;

public class AbrechnungSchritte {

    private final Ablauf ablauf;
    private final InMemoryWochenabrechnungRepository wochen = new InMemoryWochenabrechnungRepository();
    private final InMemoryVorstellungsabrechnungRepository abrechnungen =
            new InMemoryVorstellungsabrechnungRepository(wochen);
    private final ProgrammUndVerkaeufeUebernehmen uebernahme = new ProgrammUndVerkaeufeUebernehmenService(abrechnungen);
    private final Auswerten auswerten = new AuswertenService(abrechnungen);
    private final WocheAbrechnen wocheAbrechnen;
    private final VorstellungId vorstellung = VorstellungId.neu();
    private List<Auslastung> auslastung;
    /** Was die Buchhaltung zuletzt erhalten hat. */
    private List<Abrechnungsposition> verbucht;

    public AbrechnungSchritte(Ablauf ablauf) {
        this.ablauf = ablauf;
        wocheAbrechnen = new WocheAbrechnenService(
                abrechnungen, wochen, (ersterTag, positionen) -> verbucht = positionen, ablauf.uhr);
    }

    @Angenommen("abgerechnet wird {string} am {string} mit {int} Plätzen")
    public void eroeffnet(String titel, String beginn, int plaetze) {
        uebernahme.vorstellungsabrechnungEroeffnen(
                new VorstellungsabrechnungEroeffnenCommand(vorstellung, titel, zeit(beginn), plaetze));
    }

    @Angenommen("für {string} sind {int} Kinokarten zu {string} Euro verkauft")
    public void verkauft(String titel, int anzahl, String preis) {
        verbuche("K0", anzahl, preis);
    }

    @Wenn("der Kauf {string} mit {int} Kinokarten zu {string} Euro zweimal gemeldet wird")
    public void zweimalGemeldet(String auftragsnummer, int anzahl, String preis) {
        verbuche(auftragsnummer, anzahl, preis);
        verbuche(auftragsnummer, anzahl, preis);
    }

    @Wenn("die Rückgabe einer Kinokarte zu {string} Euro zweimal gemeldet wird")
    public void rueckgabeZweimal(String preis) {
        RueckgabeVerbuchenCommand rueckgabe =
                new RueckgabeVerbuchenCommand(vorstellung, List.of("N1"), euro(new BigDecimal(preis)));
        uebernahme.rueckgabeVerbuchen(rueckgabe);
        uebernahme.rueckgabeVerbuchen(rueckgabe);
    }

    @Angenommen("danach wird {int} Kinokarte für {string} zu {string} Euro zurückgegeben")
    public void zurueckgegeben(int anzahl, String titel, String preis) {
        uebernahme.rueckgabeVerbuchen(new RueckgabeVerbuchenCommand(vorstellung,
                IntStream.range(0, anzahl).mapToObj(nummer -> "R" + nummer).toList(),
                euro(new BigDecimal(preis).multiply(BigDecimal.valueOf(anzahl)))));
    }

    @Angenommen("{string} ist abgesetzt")
    @Wenn("{string} als abgesetzt gemeldet wird")
    public void abgesetzt(String titel) {
        uebernahme.absetzungVermerken(new AbsetzungVermerkenCommand(vorstellung));
    }

    @Wenn("der Kinomanager die Auslastung vom {string} bis {string} ansieht")
    public void auslastungAnsehen(String von, String bis) {
        auslastung = auswerten.auslastungAnzeigen(new AuslastungAnzeigenQuery(tag(von), tag(bis)));
    }

    @Dann("hat {string} {int} verkaufte Kinokarten, {string} Euro Einnahmen und {string} Prozent Auslastung")
    public void hat(String titel, int anzahl, String einnahmen, String prozent) {
        assertThat(auslastung).singleElement().satisfies(a -> {
            assertThat(a.titel()).isEqualTo(titel);
            assertThat(a.verkaufteKinokarten()).isEqualTo(anzahl);
            assertThat(a.einnahmen()).isEqualTo(euro(new BigDecimal(einnahmen)));
            assertThat(a.auslastungProzent()).isEqualByComparingTo(prozent);
        });
    }

    @Dann("ist {string} in der Auslastung als abgesetzt gekennzeichnet")
    public void istAbgesetzt(String titel) {
        assertThat(auslastung).singleElement().matches(Auslastung::abgesetzt);
    }

    @Dann("zeigt die Auslastung keine Vorstellungen")
    public void keine() {
        assertThat(auslastung).isEmpty();
    }

    @Angenommen("die Kinowoche ab {string} ist schon abgerechnet")
    @Wenn("der Kinoadmin die Kinowoche ab {string} abrechnet")
    public void abrechnen(String ersterTag) {
        ablauf.versuche(() ->
                wocheAbrechnen.wochenabrechnungErstellen(new WochenabrechnungErstellenCommand(tag(ersterTag))));
    }

    @Dann("ist die Kinowoche ab {string} abgerechnet")
    public void istAbgerechnet(String ersterTag) {
        assertThat(ablauf.fehler).isNull();
        assertThat(wochen.findeZuErstemTag(tag(ersterTag))).isPresent();
    }

    @Dann("erhält die Buchhaltung für {string} {int} Kinokarten und {string} Euro")
    public void buchhaltungErhaelt(String titel, int anzahl, String betrag) {
        assertThat(verbucht).singleElement().satisfies(p -> {
            assertThat(p.titel()).isEqualTo(titel);
            assertThat(p.verkaufteKinokarten()).isEqualTo(anzahl);
            assertThat(p.einnahmen()).isEqualTo(euro(new BigDecimal(betrag)));
        });
    }

    @Dann("erhält die Buchhaltung keine Einnahmen")
    public void buchhaltungErhaeltNichts() {
        assertThat(ablauf.fehler).isNull();
        assertThat(verbucht).isEmpty();
    }

    private void verbuche(String auftragsnummer, int anzahl, String preis) {
        uebernahme.verkaufVerbuchen(new VerkaufVerbuchenCommand(vorstellung, auftragsnummer, anzahl,
                euro(new BigDecimal(preis).multiply(BigDecimal.valueOf(anzahl)))));
    }

    private static Geldbetrag euro(BigDecimal betrag) {
        return new Geldbetrag(betrag, "EUR");
    }
}
