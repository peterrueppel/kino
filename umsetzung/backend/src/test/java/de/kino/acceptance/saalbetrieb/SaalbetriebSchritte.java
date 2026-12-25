package de.kino.acceptance.saalbetrieb;

import static de.kino.Zeiten.tag;
import static de.kino.Zeiten.zeit;
import static org.assertj.core.api.Assertions.assertThat;

import de.kino.acceptance.Ablauf;
import de.kino.saalbetrieb.application.port.in.AblaufplaeneAnsehen;
import de.kino.saalbetrieb.application.port.in.EinlassKontrollieren;
import de.kino.saalbetrieb.application.port.in.Gesamtablaufplan;
import de.kino.saalbetrieb.application.port.in.GesamtablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.application.port.in.KinokarteBereitstellenCommand;
import de.kino.saalbetrieb.application.port.in.KinokarteEntwertenCommand;
import de.kino.saalbetrieb.application.port.in.KinokarteSperrenCommand;
import de.kino.saalbetrieb.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.saalbetrieb.application.port.in.TagesablaufErstellenCommand;
import de.kino.saalbetrieb.application.port.in.Tagesablaufplan;
import de.kino.saalbetrieb.application.port.in.TagesablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.application.port.in.VorstellungErgaenzenCommand;
import de.kino.saalbetrieb.application.port.in.VorstellungStreichenCommand;
import de.kino.saalbetrieb.application.service.AblaufplaeneAnsehenService;
import de.kino.saalbetrieb.application.service.EinlassKontrollierenService;
import de.kino.saalbetrieb.application.service.InMemoryKinokarteRepository;
import de.kino.saalbetrieb.application.service.InMemoryTagesablaufRepository;
import de.kino.saalbetrieb.application.service.ProgrammUndVerkaeufeUebernehmenService;
import de.kino.saalbetrieb.domain.model.Ablaufpunkt;
import de.kino.saalbetrieb.domain.model.AblaufpunktArt;
import de.kino.saalbetrieb.domain.model.Einlass;
import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import de.kino.shared.domain.ValidationException;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class SaalbetriebSchritte {

    private final Ablauf ablauf;
    private final InMemoryTagesablaufRepository tagesablaeufe = new InMemoryTagesablaufRepository();
    private final InMemoryKinokarteRepository kinokarten = new InMemoryKinokarteRepository();
    private final ProgrammUndVerkaeufeUebernehmen uebernahme =
            new ProgrammUndVerkaeufeUebernehmenService(tagesablaeufe, kinokarten);
    private final AblaufplaeneAnsehen ablaufplaene = new AblaufplaeneAnsehenService(tagesablaeufe);
    private final EinlassKontrollieren einlass;
    private final Map<String, SaalId> saele = new HashMap<>();
    private final Map<String, VorstellungId> vorstellungen = new HashMap<>();
    private final Kartennummer kinokarte = Kartennummer.neu();
    private VorstellungId giltFuer;
    private ValidationException ungueltig;
    private Tagesablaufplan plan;
    private Gesamtablaufplan gesamtplan;
    private List<Einlass> einlaesse;

    public SaalbetriebSchritte(Ablauf ablauf) {
        this.ablauf = ablauf;
        einlass = new EinlassKontrollierenService(kinokarten, tagesablaeufe, ablauf.uhr);
    }

    @Angenommen("im Ablauf von {string} steht {string} am {string} mit {int} Minuten Werbung, {int} Minuten Eisverkauf und {int} Minuten Film")
    public void filmImAblauf(String saal, String titel, String beginn, int werbung, int eisverkauf, int film) {
        Instant ab = zeit(beginn);
        Instant eis = ab.plus(Duration.ofMinutes(werbung));
        Instant filmbeginn = eis.plus(Duration.ofMinutes(eisverkauf));
        erstelle(saal, beginn, List.of(
                new Ablaufpunkt(vorstellung(titel), AblaufpunktArt.WERBUNG, "Werbung", ab, eis, false),
                new Ablaufpunkt(vorstellung(titel), AblaufpunktArt.EISVERKAUF, "Eisverkauf", eis, filmbeginn, false),
                veranstaltung(titel, filmbeginn, film, false)));
    }

    @Angenommen("im Ablauf von {string} steht das Konzert {string} am {string} mit {int} Minuten")
    public void konzertImAblauf(String saal, String titel, String beginn, int minuten) {
        erstelle(saal, beginn, List.of(veranstaltung(titel, zeit(beginn), minuten, true)));
    }

    @Wenn("für {string} am {string} Ablaufpunkte von {string} bis {string} und von {string} bis {string} gemeldet werden")
    public void gemeldet(String saal, String tag, String von1, String bis1, String von2, String bis2) {
        ungueltig = null;
        try {
            erstelle(saal, tag + " " + von1, List.of(
                    punkt("Erste", tag, von1, bis1), punkt("Zweite", tag, von2, bis2)));
        } catch (ValidationException e) {
            ungueltig = e;
        }
    }

    @Dann("werden die Ablaufpunkte als ungültig abgelehnt")
    public void ungueltig() {
        assertThat(ungueltig).isNotNull();
        assertThat(tagesablaeufe.alle()).isEmpty();
    }

    @Wenn("die Zusatzvorstellung {string} am {string} mit {int} Minuten in {string} gemeldet wird")
    public void zusatzvorstellung(String titel, String beginn, int minuten, String saal) {
        uebernahme.vorstellungErgaenzen(new VorstellungErgaenzenCommand(saal(saal), saal, tag(beginn.split(" ")[0]),
                List.of(veranstaltung(titel, zeit(beginn), minuten, false))));
    }

    @Wenn("die Vorstellung {string} im Ablauf gestrichen wird")
    public void gestrichen(String titel) {
        uebernahme.vorstellungStreichen(new VorstellungStreichenCommand(vorstellung(titel)));
    }

    @Wenn("der Betriebsmitarbeiter den Tagesablaufplan von {string} für den {string} ansieht")
    public void tagesablaufplan(String saal, String tag) {
        ablauf.versuche(() -> plan =
                ablaufplaene.tagesablaufplanAnzeigen(new TagesablaufplanAnzeigenQuery(saal(saal), tag(tag))));
    }

    @Wenn("der Betriebsmitarbeiter den Gesamtablaufplan für den {string} ansieht")
    public void gesamtablaufplan(String tag) {
        gesamtplan = ablaufplaene.gesamtablaufplanAnzeigen(new GesamtablaufplanAnzeigenQuery(tag(tag)));
    }

    @Dann("beginnt im Ablaufplan {string} um {string}")
    public void beginntUm(String bezeichnung, String uhrzeit) {
        assertThat(plan.ablaufpunkte()).filteredOn(p -> p.bezeichnung().equals(bezeichnung)).singleElement()
                .satisfies(p -> assertThat(p.beginn()).isEqualTo(zeit("08.01.2027 " + uhrzeit)));
    }

    @Dann("zeigt der Gesamtablaufplan die Säle {string}")
    public void zeigtSaele(String erwartet) {
        assertThat(gesamtplan.saele().stream().map(Tagesablaufplan::saalName).collect(Collectors.joining(", ")))
                .isEqualTo(erwartet);
    }

    @Dann("ist {string} als Sonderveranstaltung markiert")
    public void istMarkiert(String bezeichnung) {
        assertThat(gesamtplan.saele().stream().flatMap(s -> s.ablaufpunkte().stream())
                .filter(Ablaufpunkt::sonderveranstaltung).map(Ablaufpunkt::bezeichnung)).containsExactly(bezeichnung);
    }

    @Dann("hat der Tagesablauf von {string} am {string} {int} Ablaufpunkte")
    public void hatAblaufpunkte(String saal, String tag, int anzahl) {
        assertThat(ablauf.fehler).isNull();
        assertThat(ablaufplaene.tagesablaufplanAnzeigen(new TagesablaufplanAnzeigenQuery(saal(saal), tag(tag)))
                .ablaufpunkte()).hasSize(anzahl);
    }

    @Angenommen("für {string} am {string} ist eine Kinokarte ausgestellt")
    public void ausgestellt(String titel, String beginn) {
        ausgestelltMitWerbung(titel, beginn, 26);
    }

    @Angenommen("für {string} am {string} mit {int} Minuten Werbung und Eisverkauf ist eine Kinokarte ausgestellt")
    public void ausgestelltMitWerbung(String titel, String beginn, int vorDemFilm) {
        filmImAblauf("Saal 1", titel, beginn, vorDemFilm - 10, 10, 154);
        giltFuer = vorstellung(titel);
        nochEinmal();
    }

    @Angenommen("die Kinokarte wird noch einmal gemeldet")
    public void nochEinmal() {
        uebernahme.kinokarteBereitstellen(new KinokarteBereitstellenCommand(kinokarte, giltFuer, "Reihe 2, Platz 1"));
    }

    @Angenommen("die Kinokarte ist schon entwertet")
    public void schonEntwertet() {
        einlass.kinokarteEntwerten(new KinokarteEntwertenCommand(kinokarte, giltFuer));
    }

    @Angenommen("am selben Tag läuft auch {string}")
    public void laeuftAuch(String titel) {
        vorstellung(titel);
    }

    @Angenommen("die ausgestellte Kinokarte wurde zurückgegeben")
    @Wenn("die ausgestellte Kinokarte gesperrt wird")
    public void gesperrt() {
        uebernahme.kinokarteSperren(new KinokarteSperrenCommand(kinokarte));
    }

    @Wenn("der Einlasser den Einlass ansieht")
    public void siehtEinlassAn() {
        einlaesse = einlass.einlassAnzeigen();
    }

    @Dann("ist gerade Einlass für {string}")
    public void geradeEinlass(String titel) {
        assertThat(einlaesse).filteredOn(e -> e.istOffen(ablauf.uhr.jetzt)).extracting(Einlass::titel)
                .containsExactly(titel);
    }

    @Dann("beginnt der nächste Einlass um {string} für {string}")
    public void naechsterEinlass(String uhrzeit, String titel) {
        assertThat(einlaesse).noneMatch(e -> e.istOffen(ablauf.uhr.jetzt));
        assertThat(einlaesse.getFirst().titel()).isEqualTo(titel);
        assertThat(einlaesse.getFirst().beginn()).isEqualTo(zeit("08.01.2027 " + uhrzeit));
    }

    @Wenn("der Einlasser die Kinokarte für {string} scannt")
    public void scannt(String titel) {
        ablauf.versuche(() ->
                einlass.kinokarteEntwerten(new KinokarteEntwertenCommand(kinokarte, vorstellung(titel))));
    }

    @Wenn("der Einlasser für {string} den Code {string} scannt")
    public void scanntCode(String titel, String code) {
        ablauf.versuche(() -> einlass.kinokarteEntwerten(
                new KinokarteEntwertenCommand(new Kartennummer(code), vorstellung(titel))));
    }

    @Dann("erhält der Kinobesucher Zutritt")
    public void zutritt() {
        assertThat(ablauf.fehler).isNull();
        assertThat(kinokarten.finde(kinokarte).orElseThrow().entwertet()).isTrue();
    }

    private void erstelle(String saal, String beginn, List<Ablaufpunkt> punkte) {
        uebernahme.tagesablaufErstellen(
                new TagesablaufErstellenCommand(saal(saal), saal, tag(beginn.split(" ")[0]), punkte));
    }

    private Ablaufpunkt punkt(String titel, String tag, String von, String bis) {
        return new Ablaufpunkt(vorstellung(titel), AblaufpunktArt.VERANSTALTUNG, titel, zeit(tag + " " + von),
                zeit(tag + " " + bis), false);
    }

    private Ablaufpunkt veranstaltung(String titel, Instant beginn, int minuten, boolean sonderveranstaltung) {
        return new Ablaufpunkt(vorstellung(titel), AblaufpunktArt.VERANSTALTUNG, titel, beginn,
                beginn.plus(Duration.ofMinutes(minuten)), sonderveranstaltung);
    }

    private SaalId saal(String name) {
        return saele.computeIfAbsent(name, n -> SaalId.neu());
    }

    private VorstellungId vorstellung(String titel) {
        return vorstellungen.computeIfAbsent(titel, t -> VorstellungId.neu());
    }
}
