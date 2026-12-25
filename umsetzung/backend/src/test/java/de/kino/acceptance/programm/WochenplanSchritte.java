package de.kino.acceptance.programm;

import static de.kino.Zeiten.tag;
import static de.kino.Zeiten.zeit;
import static org.assertj.core.api.Assertions.assertThat;

import de.kino.programm.application.port.in.PlanungsAnsicht;
import de.kino.programm.application.port.in.PlanungsEintrag;
import de.kino.programm.application.port.in.SaalAuswahl;
import de.kino.programm.application.port.in.SaalUebernehmenCommand;
import de.kino.programm.application.port.in.SaalgroesseAnpassenCommand;
import de.kino.programm.application.port.in.SaeleZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.VorstellungAbsetzenCommand;
import de.kino.programm.application.port.in.VorstellungEntfernenCommand;
import de.kino.programm.application.port.in.VorstellungPlanenCommand;
import de.kino.programm.application.port.in.VorstellungenWegenUmbauAbsetzenCommand;
import de.kino.programm.application.port.in.WochenplanAnlegenCommand;
import de.kino.programm.application.port.in.WochenplanAnsicht;
import de.kino.programm.application.port.in.WochenplanAnzeigenQuery;
import de.kino.programm.application.port.in.WochenplanEintrag;
import de.kino.programm.application.port.in.WochenplanFreigebenCommand;
import de.kino.programm.application.port.in.WochenplanungAnzeigenQuery;
import de.kino.programm.application.port.in.ZusatzvorstellungPlanenCommand;
import de.kino.programm.domain.model.Absetzungsgrund;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.Vorstellungsangaben;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanFreigegeben;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanStatus;
import de.kino.programm.domain.service.Vorstellungsplanung;
import de.kino.shared.domain.Ortszeit;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

public class WochenplanSchritte {

    private static final String PREIS = "11,00";

    private final ProgrammWelt welt;
    private PlanungsAnsicht planung;
    private WochenplanAnsicht oeffentlich;
    private List<SaalAuswahl> saele;

    public WochenplanSchritte(ProgrammWelt welt) {
        this.welt = welt;
    }

    // Säle

    @Angenommen("es gibt den Saal {string} mit {int} Plätzen ab {string}")
    @Wenn("der Saal {string} mit {int} Plätzen ab {string} übernommen wird")
    public void saalUebernehmen(String name, int plaetze, String ab) {
        welt.saalaenderungen.saalUebernehmen(
                new SaalUebernehmenCommand(SaalId.neu(), name, new Saalgroesse(tag(ab), plaetze)));
    }

    @Wenn("die Größe von {string} ab {string} auf {int} Plätze angepasst wird")
    public void saalgroesseAnpassen(String saal, String ab, int plaetze) {
        welt.saalaenderungen.saalgroesseAnpassen(
                new SaalgroesseAnpassenCommand(welt.saal(saal).id(), new Saalgroesse(tag(ab), plaetze)));
    }

    /** Wie der Listener: erst die Saalgröße, dann das Absetzen. */
    @Angenommen("{string} wird ab {string} auf {int} Plätze umgebaut")
    @Wenn("{string} ab {string} auf {int} Plätze umgebaut wird")
    public void umbauen(String saal, String ab, int plaetze) {
        saalgroesseAnpassen(saal, ab, plaetze);
        welt.saalaenderungen.vorstellungenWegenUmbauAbsetzen(
                new VorstellungenWegenUmbauAbsetzenCommand(welt.saal(saal).id(), tag(ab)));
    }

    @Wenn("der Kinomanager die Säle zur Planung am {string} ansieht")
    public void saeleAnsehen(String am) {
        saele = welt.wochenplanErstellen.saeleZurPlanungAnzeigen(new SaeleZurPlanungAnzeigenQuery(tag(am)));
    }

    @Dann("sieht er die Säle {string}")
    public void siehtSaele(String erwartet) {
        assertThat(saele.stream().map(s -> s.name() + " (" + s.platzanzahl() + " Plätze)")
                .collect(Collectors.joining(", "))).isEqualTo(erwartet);
    }

    // Wochenplan

    @Angenommen("es gibt den Wochenplan ab {string}")
    public void esGibtDenWochenplan(String ab) {
        welt.wochenplanErstellen.wochenplanAnlegen(new WochenplanAnlegenCommand(tag(ab)));
    }

    @Wenn("der Kinomanager den Wochenplan ab {string} anlegt")
    public void wochenplanAnlegen(String ab) {
        welt.ablauf.versuche(() -> esGibtDenWochenplan(ab));
    }

    @Angenommen("der Wochenplan ab {string} ist freigegeben")
    public void istFreigegeben(String ab) {
        welt.wochenplanErstellen.wochenplanFreigeben(new WochenplanFreigebenCommand(plan(tag(ab)).id()));
    }

    @Wenn("der Kinomanager den Wochenplan ab {string} freigibt")
    public void freigeben(String ab) {
        welt.ablauf.versuche(() -> istFreigegeben(ab));
    }

    @Dann("ist der Wochenplan ab {string} freigegeben")
    public void planIstFreigegeben(String ab) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(plan(tag(ab)).status()).isEqualTo(WochenplanStatus.FREIGEGEBEN);
        assertThat(welt.gemeldet).hasAtLeastOneElementOfType(WochenplanFreigegeben.class);
    }

    @Dann("ist der Wochenplan ab {string} ein Entwurf ohne Vorstellungen")
    public void istLeererEntwurf(String ab) {
        assertThat(welt.ablauf.fehler).isNull();
        PlanungsAnsicht ansicht = planung(tag(ab));
        assertThat(ansicht.status()).isEqualTo(WochenplanStatus.ENTWURF);
        assertThat(ansicht.eintraege()).isEmpty();
    }

    // Vorstellungen planen

    @Angenommen("der Film {string} ist am {string} in {string} geplant")
    public void filmIstGeplant(String film, String beginn, String saal) {
        plane(tagVon(beginn), Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, filmId(film), null, null, PREIS);
    }

    @Angenommen("eine Schulveranstaltung mit dem Film {string} ist am {string} in {string} geplant")
    public void schulveranstaltungIstGeplant(String film, String beginn, String saal) {
        plane(tagVon(beginn), Veranstaltungsart.SCHULVERANSTALTUNG, saalId(saal), beginn, filmId(film), null, null, null);
    }

    /** Umgeht die Prüfung der Nachbarwoche, so wie zwei gleichzeitige Bearbeitungen. */
    @Angenommen("gleichzeitig ist der Film {string} am {string} und am {string} in {string} geplant worden")
    public void gleichzeitigGeplant(String film, String erster, String zweiter, String saal) {
        for (String beginn : List.of(erster, zweiter)) {
            Wochenplan plan = plan(tagVon(beginn));
            plan.vorstellungPlanen(new Vorstellungsplanung().bestimme(new Vorstellungsangaben(
                    Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), zeit(beginn), filmId(film), null, null, geld(PREIS)),
                    Optional.of(welt.film(film)), Optional.of(welt.saal(saal))), List.of());
        }
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} den Film {string} am {string} in {string} für {string} Euro plant")
    public void filmPlanen(String ab, String film, String beginn, String saal, String preis) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, filmId(film), null, null, preis);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} den Film {string} am {string} in {string} ohne Kartenpreis plant")
    public void filmOhnePreisPlanen(String ab, String film, String beginn, String saal) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, filmId(film), null, null, null);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} eine Filmvorstellung ohne Film am {string} in {string} plant")
    public void filmvorstellungOhneFilmPlanen(String ab, String beginn, String saal) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, null, null, null, PREIS);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} den Film {string} mit dem eigenen Titel {string} am {string} in {string} plant")
    public void filmMitTitelPlanen(String ab, String film, String titel, String beginn, String saal) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, filmId(film), titel, null, PREIS);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} einen unbekannten Film am {string} in {string} plant")
    public void unbekanntenFilmPlanen(String ab, String beginn, String saal) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), beginn, FilmId.neu(), null, null, PREIS);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} den Film {string} am {string} in einem unbekannten Saal plant")
    public void inUnbekanntemSaalPlanen(String ab, String film, String beginn) {
        versuche(ab, Veranstaltungsart.FILMVORSTELLUNG, SaalId.neu(), beginn, filmId(film), null, null, PREIS);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} eine Schulveranstaltung mit dem Film {string} am {string} in {string} plant")
    public void schulveranstaltungPlanen(String ab, String film, String beginn, String saal) {
        versuche(ab, Veranstaltungsart.SCHULVERANSTALTUNG, saalId(saal), beginn, filmId(film), null, null, null);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} eine Schulveranstaltung mit dem Film {string} am {string} in {string} für {string} Euro plant")
    public void schulveranstaltungMitPreisPlanen(String ab, String film, String beginn, String saal, String preis) {
        versuche(ab, Veranstaltungsart.SCHULVERANSTALTUNG, saalId(saal), beginn, filmId(film), null, null, preis);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} das Konzert {string} mit {int} Minuten am {string} in {string} für {string} Euro plant")
    public void konzertPlanen(String ab, String titel, int minuten, String beginn, String saal, String preis) {
        versuche(ab, Veranstaltungsart.KONZERT, saalId(saal), beginn, null, titel, Duration.ofMinutes(minuten), preis);
    }

    @Angenommen("die Zusatzvorstellung {string} ist am {string} in {string} geplant")
    public void zusatzvorstellungIstGeplant(String film, String beginn, String saal) {
        zusatzvorstellung(plan(tagVon(beginn)).id(), film, beginn, saal, PREIS);
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} die Zusatzvorstellung {string} am {string} in {string} für {string} Euro plant")
    public void zusatzvorstellungPlanen(String ab, String film, String beginn, String saal, String preis) {
        welt.ablauf.versuche(() -> zusatzvorstellung(plan(tag(ab)).id(), film, beginn, saal, preis));
    }

    @Dann("im Wochenplan ab {string} sind noch {int} Zusatzvorstellungen möglich")
    public void offenerErsatz(String ab, int anzahl) {
        assertThat(planung(tag(ab)).offenerErsatz()).isEqualTo(anzahl);
    }

    // Vorstellungen entfernen und absetzen

    @Wenn("der Kinomanager die Vorstellung am {string} in {string} entfernt")
    public void entfernen(String beginn, String saal) {
        VorstellungId id = eintrag(beginn, saal).vorstellungId();
        welt.ablauf.versuche(() -> welt.wochenplanErstellen.vorstellungEntfernen(
                new VorstellungEntfernenCommand(plan(tagVon(beginn)).id(), id)));
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} eine unbekannte Vorstellung entfernt")
    public void unbekannteEntfernen(String ab) {
        welt.ablauf.versuche(() -> welt.wochenplanErstellen.vorstellungEntfernen(
                new VorstellungEntfernenCommand(plan(tag(ab)).id(), VorstellungId.neu())));
    }

    @Angenommen("die Vorstellung am {string} in {string} ist abgesetzt")
    public void istAbgesetzt(String beginn, String saal) {
        welt.wochenplanErstellen.vorstellungAbsetzen(new VorstellungAbsetzenCommand(
                plan(tagVon(beginn)).id(), eintrag(beginn, saal).vorstellungId()));
    }

    @Wenn("der Kinomanager die Vorstellung am {string} in {string} absetzt")
    public void absetzen(String beginn, String saal) {
        welt.ablauf.versuche(() -> istAbgesetzt(beginn, saal));
    }

    @Wenn("der Kinomanager im Wochenplan ab {string} eine unbekannte Vorstellung absetzt")
    public void unbekannteAbsetzen(String ab) {
        welt.ablauf.versuche(() -> welt.wochenplanErstellen.vorstellungAbsetzen(
                new VorstellungAbsetzenCommand(plan(tag(ab)).id(), VorstellungId.neu())));
    }

    @Dann("ist die Vorstellung am {string} in {string} vom Kinomanager abgesetzt")
    public void vomKinomanagerAbgesetzt(String beginn, String saal) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(eintrag(beginn, saal).absetzungsgrund()).isEqualTo(Absetzungsgrund.KINOMANAGER);
    }

    @Dann("ist die Vorstellung am {string} in {string} wegen Saalumbaus abgesetzt")
    public void wegenUmbausAbgesetzt(String beginn, String saal) {
        assertThat(eintrag(beginn, saal).absetzungsgrund()).isEqualTo(Absetzungsgrund.SAALUMBAU);
    }

    @Dann("ist die Vorstellung am {string} in {string} nicht abgesetzt")
    public void nichtAbgesetzt(String beginn, String saal) {
        assertThat(eintrag(beginn, saal).absetzungsgrund()).isNull();
    }

    // Ansehen

    @Dann("enthält der Wochenplan ab {string} die Vorstellung {string} in {string} von {string} bis {string}")
    public void enthaeltVorstellung(String ab, String titel, String saal, String beginn, String ende) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(planung(tag(ab)).eintraege()).anySatisfy(e -> {
            assertThat(e.titel()).isEqualTo(titel);
            assertThat(e.saalName()).isEqualTo(saal);
            assertThat(e.beginn()).isEqualTo(zeit(beginn));
            assertThat(e.ende()).isEqualTo(zeit(ende));
        });
    }

    @Dann("ist die Vorstellung am {string} mit {int} Plätzen veröffentlicht")
    public void mitPlaetzenVeroeffentlicht(String beginn, int plaetze) {
        assertThat(welt.gemeldet).filteredOn(WochenplanFreigegeben.class::isInstance).singleElement()
                .satisfies(event -> assertThat(((WochenplanFreigegeben) event).vorstellungen())
                        .filteredOn(v -> v.beginn().equals(zeit(beginn))).singleElement()
                        .satisfies(v -> assertThat(v.platzanzahl()).isEqualTo(plaetze)));
    }

    @Wenn("der Kinomanager die Wochenplanung zum {string} ansieht")
    public void planungAnsehen(String zum) {
        welt.ablauf.versuche(() -> planung = planung(tag(zum)));
    }

    @Dann("sieht er in der Wochenplanung {int} Vorstellungen")
    public void siehtInDerPlanung(int anzahl) {
        assertThat(planung.eintraege()).hasSize(anzahl).extracting(PlanungsEintrag::beginn).isSorted();
    }

    @Wenn("der Kinobesucher den Wochenplan zum {string} ansieht")
    public void oeffentlichAnsehen(String zum) {
        welt.ablauf.versuche(() -> oeffentlich = oeffentlich(zum));
    }

    @Dann("sieht er im öffentlichen Wochenplan {int} Vorstellungen")
    public void siehtOeffentlich(int anzahl) {
        assertThat(oeffentlich.eintraege()).hasSize(anzahl);
    }

    @Dann("sieht er zum Film {string} das Filmplakat {string}")
    public void siehtFilmplakat(String titel, String adresse) {
        assertThat(oeffentlich.eintraege()).filteredOn(e -> e.titel().equals(titel)).isNotEmpty()
                .allSatisfy(e -> assertThat(e.filmplakat()).isEqualTo(new Filmplakat(adresse)));
    }

    @Dann("sieht er zum Film {string} kein Filmplakat")
    public void siehtKeinFilmplakat(String titel) {
        assertThat(oeffentlich.eintraege()).filteredOn(e -> e.titel().equals(titel)).isNotEmpty()
                .allSatisfy(e -> assertThat(e.filmplakat()).isNull());
    }

    @Dann("im öffentlichen Wochenplan zum {string} steht die Vorstellung {string}")
    public void stehtOeffentlich(String zum, String titel) {
        assertThat(oeffentlich(zum).eintraege()).extracting(WochenplanEintrag::titel).containsExactly(titel);
    }

    @Dann("im öffentlichen Wochenplan zum {string} stehen keine Vorstellungen")
    public void stehenKeine(String zum) {
        assertThat(oeffentlich(zum).eintraege()).isEmpty();
    }

    private void versuche(String ab, Veranstaltungsart art, SaalId saal, String beginn, FilmId film, String titel,
            Duration dauer, String preis) {
        welt.ablauf.versuche(() -> plane(tag(ab), art, saal, beginn, film, titel, dauer, preis));
    }

    private void plane(LocalDate tag, Veranstaltungsart art, SaalId saal, String beginn, FilmId film, String titel,
            Duration dauer, String preis) {
        welt.wochenplanErstellen.vorstellungPlanen(new VorstellungPlanenCommand(
                plan(tag).id(), art, saal, zeit(beginn), film, titel, dauer, geld(preis)));
    }

    private void zusatzvorstellung(WochenplanId plan, String film, String beginn, String saal, String preis) {
        welt.wochenplanErstellen.zusatzvorstellungPlanen(new ZusatzvorstellungPlanenCommand(plan,
                Veranstaltungsart.FILMVORSTELLUNG, saalId(saal), zeit(beginn), filmId(film), null, null, geld(preis)));
    }

    private PlanungsEintrag eintrag(String beginn, String saal) {
        return planung(tagVon(beginn)).eintraege().stream()
                .filter(e -> e.beginn().equals(zeit(beginn)) && e.saalName().equals(saal))
                .reduce((a, b) -> b).orElseThrow();
    }

    private PlanungsAnsicht planung(LocalDate tag) {
        return welt.wochenplanErstellen.wochenplanungAnzeigen(new WochenplanungAnzeigenQuery(tag));
    }

    private WochenplanAnsicht oeffentlich(String zum) {
        return welt.wochenplanAnsehen.wochenplanAnzeigen(new WochenplanAnzeigenQuery(tag(zum)));
    }

    private Wochenplan plan(LocalDate tag) {
        return welt.wochenplaene.findeZuTag(tag).flatMap(welt.wochenplaene::finde).orElseThrow();
    }

    private FilmId filmId(String titel) {
        return welt.film(titel).id();
    }

    private SaalId saalId(String name) {
        return welt.saal(name).id();
    }

    private static LocalDate tagVon(String beginn) {
        return Ortszeit.tagVon(zeit(beginn));
    }

    private static Geldbetrag geld(String preis) {
        return preis == null ? null : new Geldbetrag(new BigDecimal(preis.replace(',', '.')), "EUR");
    }
}
