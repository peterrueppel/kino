package de.kino.acceptance.programm;

import static org.assertj.core.api.Assertions.assertThat;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmAuswahl;
import de.kino.programm.application.port.in.FilmKorrigierenCommand;
import de.kino.programm.application.port.in.FilmplakatZuordnenCommand;
import de.kino.programm.application.port.in.VerleihvorgabeErfassenCommand;
import de.kino.programm.application.port.in.WerbungZuordnenCommand;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Werbespot;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.time.Duration;
import java.util.List;

public class FilmSchritte {

    private final ProgrammWelt welt;
    private List<FilmAuswahl> gesehen;

    public FilmSchritte(ProgrammWelt welt) {
        this.welt = welt;
    }

    @Angenommen("es gibt keine Filme")
    public void esGibtKeineFilme() {
        assertThat(welt.filme.anzahl()).isZero();
    }

    @Angenommen("es gibt den Film {string} mit {int} Minuten und {string}")
    public void esGibtDenFilm(String titel, int minuten, String altersfreigabe) {
        welt.wochenplanErstellen.filmAnlegen(command(titel, minuten, altersfreigabe));
    }

    @Angenommen("dem Film {string} ist der Werbespot {string} mit {int} Minuten zugeordnet")
    @Wenn("der Kinomanager dem Film {string} den Werbespot {string} mit {int} Minuten zuordnet")
    public void werbungZuordnen(String titel, String werbespot, int minuten) {
        welt.wochenplanErstellen.werbungZuordnen(new WerbungZuordnenCommand(welt.film(titel).id(),
                List.of(new Werbespot(werbespot, Duration.ofMinutes(minuten)))));
    }

    @Angenommen("für den Film {string} ist die Verleihvorgabe {string} erfasst")
    @Wenn("der Kinomanager für den Film {string} die Verleihvorgabe {string} erfasst")
    public void verleihvorgabeErfassen(String titel, String vorgabe) {
        welt.wochenplanErstellen.verleihvorgabeErfassen(
                new VerleihvorgabeErfassenCommand(welt.film(titel).id(), vorgabe));
    }

    @Angenommen("dem Film {string} ist das Filmplakat {string} zugeordnet")
    @Wenn("der Kinomanager dem Film {string} das Filmplakat {string} zuordnet")
    public void filmplakatZuordnen(String titel, String adresse) {
        welt.wochenplanErstellen.filmplakatZuordnen(
                new FilmplakatZuordnenCommand(welt.film(titel).id(), new Filmplakat(adresse)));
    }

    @Wenn("der Kinomanager das Filmplakat des Films {string} entfernt")
    public void filmplakatEntfernen(String titel) {
        welt.wochenplanErstellen.filmplakatZuordnen(new FilmplakatZuordnenCommand(welt.film(titel).id(), null));
    }

    @Wenn("der Kinomanager den Film {string} auf {string} mit {int} Minuten und {string} korrigiert")
    public void filmKorrigieren(String titel, String neuerTitel, int minuten, String altersfreigabe) {
        FilmId id = welt.film(titel).id();
        welt.ablauf.versuche(() -> welt.wochenplanErstellen.filmKorrigieren(new FilmKorrigierenCommand(
                id, neuerTitel, Duration.ofMinutes(minuten), Altersfreigabe.valueOf(altersfreigabe))));
    }

    @Wenn("der Kinomanager den Film {string} mit {int} Minuten und {string} anlegt")
    public void filmAnlegen(String titel, int minuten, String altersfreigabe) {
        welt.ablauf.versuche(() -> welt.wochenplanErstellen.filmAnlegen(command(titel, minuten, altersfreigabe)));
    }

    @Wenn("der Kinomanager die Filme zur Planung ansieht")
    public void filmeZurPlanungAnsehen() {
        gesehen = filmeZurPlanung();
    }

    @Dann("gibt es den Film {string}")
    public void gibtEsDenFilm(String titel) {
        assertThat(welt.ablauf.fehler).isNull();
        assertThat(filmeZurPlanung()).extracting(FilmAuswahl::titel).containsExactly(titel);
    }

    @Dann("wird das Anlegen mit {string} abgelehnt")
    public void anlegenWirdAbgelehnt(String fehler) {
        assertThat(welt.ablauf.fehler).isNotNull();
        assertThat(welt.ablauf.fehler.getClass().getSimpleName()).isEqualTo(fehler);
        assertThat(filmeZurPlanung()).isEmpty();
    }

    @Dann("sieht er keine Filme")
    public void siehtKeineFilme() {
        assertThat(gesehen).isEmpty();
    }

    @Dann("hat der Film {string} eine Laufzeit von {int} Minuten und die Altersfreigabe {string}")
    public void hatLaufzeitUndAltersfreigabe(String titel, int minuten, String altersfreigabe) {
        assertThat(gesehenerFilm(titel).laufzeit()).isEqualTo(Duration.ofMinutes(minuten));
        assertThat(gesehenerFilm(titel).altersfreigabe()).isEqualTo(Altersfreigabe.valueOf(altersfreigabe));
    }

    @Dann("dauert der Film {string} als Filmvorstellung {int} Minuten")
    @Dann("der Film {string} dauert als Filmvorstellung {int} Minuten")
    public void dauertAlsFilmvorstellung(String titel, int minuten) {
        assertThat(gesehenerFilm(titel).dauerAlsFilmvorstellung()).isEqualTo(Duration.ofMinutes(minuten));
    }

    @Dann("der Film {string} hat keine Werbung und keine Verleihvorgaben")
    public void hatKeineWerbungUndKeineVerleihvorgaben(String titel) {
        assertThat(gesehenerFilm(titel).werbung()).isEmpty();
        assertThat(gesehenerFilm(titel).verleihvorgaben()).isEmpty();
    }

    @Dann("hat der Film {string} den Werbespot {string} mit {int} Minuten")
    @Dann("der Film {string} hat den Werbespot {string} mit {int} Minuten")
    public void hatDenWerbespot(String titel, String werbespot, int minuten) {
        assertThat(gesehenerFilm(titel).werbung())
                .containsExactly(new Werbespot(werbespot, Duration.ofMinutes(minuten)));
    }

    @Dann("der Film {string} hat die Verleihvorgabe {string}")
    public void hatDieVerleihvorgabe(String titel, String vorgabe) {
        assertThat(gesehenerFilm(titel).verleihvorgaben()).containsExactly(vorgabe);
    }

    @Dann("hat der Film {string} die Verleihvorgaben {string} und {string}")
    public void hatDieVerleihvorgaben(String titel, String erste, String zweite) {
        assertThat(gesehenerFilm(titel).verleihvorgaben()).containsExactly(erste, zweite);
    }

    @Dann("sieht er die Filme in der Reihenfolge {string}, {string}")
    public void siehtFilmeInDerReihenfolge(String erster, String zweiter) {
        assertThat(gesehen).extracting(FilmAuswahl::titel).containsExactly(erster, zweiter);
    }

    @Dann("sieht er {int} Filme mit dem Titel {string}")
    public void siehtFilmeMitDemTitel(int anzahl, String titel) {
        assertThat(gesehen).filteredOn(film -> film.titel().equals(titel)).hasSize(anzahl);
    }

    private List<FilmAuswahl> filmeZurPlanung() {
        return welt.wochenplanErstellen.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery());
    }

    private FilmAuswahl gesehenerFilm(String titel) {
        assertThat(gesehen).extracting(FilmAuswahl::titel).containsOnlyOnce(titel);
        return gesehen.stream().filter(film -> film.titel().equals(titel)).findFirst().orElseThrow();
    }

    private static FilmAnlegenCommand command(String titel, int minuten, String altersfreigabe) {
        return new FilmAnlegenCommand(titel, Duration.ofMinutes(minuten), Altersfreigabe.valueOf(altersfreigabe));
    }
}
