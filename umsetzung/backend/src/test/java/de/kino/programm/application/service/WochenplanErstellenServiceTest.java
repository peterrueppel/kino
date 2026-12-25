package de.kino.programm.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.kino.TestUhr;
import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmAuswahl;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmAngelegt;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.FilmtitelFehlt;
import de.kino.programm.domain.model.UngueltigeLaufzeit;
import de.kino.programm.domain.model.Werbespot;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class WochenplanErstellenServiceTest {

    private final InMemoryFilmRepository filme = new InMemoryFilmRepository();
    private final List<Object> gemeldet = new ArrayList<>();
    private final WochenplanErstellenService service = new WochenplanErstellenService(filme,
            new InMemorySaalRepository(), new InMemoryWochenplanRepository(), plan -> { }, gemeldet::addAll, new TestUhr());

    @Test
    @DisplayName("FilmAnlegen: der Film wird gespeichert und FilmAngelegt gemeldet")
    void angelegterFilmWirdGespeichertUndGemeldet() {
        FilmId id = service.filmAnlegen(
                new FilmAnlegenCommand("Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16));

        assertThat(filme.finde(id)).hasValueSatisfying(film -> {
            assertThat(film.titel()).isEqualTo("Pulp Fiction");
            assertThat(film.verleihvorgaben()).isEmpty();
            assertThat(film.werbung()).isEmpty();
        });
        assertThat(gemeldet).containsExactly(new FilmAngelegt(id, "Pulp Fiction"));
    }

    @Test
    @DisplayName("INV-1: UngueltigeLaufzeit, nichts wird gespeichert oder gemeldet")
    void beiUngueltigerLaufzeitEntstehtKeinFilm() {
        assertThatThrownBy(() -> service.filmAnlegen(
                new FilmAnlegenCommand("Pulp Fiction", Duration.ZERO, Altersfreigabe.FSK16)))
                .isInstanceOf(UngueltigeLaufzeit.class);
        assertThat(filme.anzahl()).isZero();
        assertThat(gemeldet).isEmpty();
    }

    @Test
    @DisplayName("INV-2: FilmtitelFehlt, nichts wird gespeichert oder gemeldet")
    void ohneTitelEntstehtKeinFilm() {
        assertThatThrownBy(() -> service.filmAnlegen(
                new FilmAnlegenCommand(" ", Duration.ofMinutes(154), Altersfreigabe.FSK16)))
                .isInstanceOf(FilmtitelFehlt.class);
        assertThat(filme.anzahl()).isZero();
        assertThat(gemeldet).isEmpty();
    }

    @Test
    @DisplayName("FilmeZurPlanungAnzeigen: ohne Filme ist die Liste leer")
    void ohneFilmeIstDieListeLeer() {
        assertThat(service.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery())).isEmpty();
    }

    @Test
    @DisplayName("FilmeZurPlanungAnzeigen: Film mit Verleihvorgaben, Werbung und Dauer als Filmvorstellung")
    void filmWirdMitAllenAngabenAngezeigt() {
        FilmId id = FilmId.neu();
        Werbespot limonade = new Werbespot("Limonade", Duration.ofMinutes(16));
        filme.speichere(Film.rekonstituieren(id, "Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16,
                List.of("mindestens zwei Wochen im größten Saal"), List.of(limonade), null));

        assertThat(service.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()))
                .containsExactly(new FilmAuswahl(id, "Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16,
                        List.of("mindestens zwei Wochen im größten Saal"), List.of(limonade),
                        Duration.ofMinutes(180), null));
        assertThat(gemeldet).isEmpty();
    }

    @Test
    @DisplayName("FilmeZurPlanungAnzeigen: deutsche Sortierung nach Titel, Umlaute und Kleinschreibung eingereiht")
    void filmeSindNachTitelSortiert() {
        List.of("Zorro", "Ähnlich", "apollo 13", "Über den Wolken", "Alien", "Zodiac", "Ultra", "2001")
                .forEach(titel -> speichereFilm(FilmId.neu(), titel));

        assertThat(service.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()))
                .extracting(FilmAuswahl::titel)
                .containsExactly("2001", "Ähnlich", "Alien", "apollo 13", "Über den Wolken", "Ultra", "Zodiac",
                        "Zorro");
    }

    @Test
    @DisplayName("FilmeZurPlanungAnzeigen: Titel werden Wort für Wort sortiert")
    void titelWerdenWortFuerWortSortiert() {
        List.of("Derby", "der Zug", "Der Pate", "Der", "Der Englische Patient")
                .forEach(titel -> speichereFilm(FilmId.neu(), titel));

        assertThat(service.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()))
                .extracting(FilmAuswahl::titel)
                .containsExactly("Der", "Der Englische Patient", "Der Pate", "der Zug", "Derby");
    }

    @Test
    @DisplayName("FilmeZurPlanungAnzeigen: gleiche Titel erscheinen alle, unabhängig vom Anlegen in gleicher Reihenfolge")
    void gleicheTitelHabenEineFesteReihenfolge() {
        FilmId erste = new FilmId(new UUID(0, 1));
        FilmId zweite = new FilmId(new UUID(0, 2));
        FilmId dritte = new FilmId(new UUID(0, 3));
        List.of(dritte, erste, zweite).forEach(id -> speichereFilm(id, "Nosferatu"));

        assertThat(service.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()))
                .extracting(FilmAuswahl::filmId)
                .containsExactly(erste, zweite, dritte);
    }

    private void speichereFilm(FilmId id, String titel) {
        filme.speichere(Film.rekonstituieren(id, titel, Duration.ofMinutes(94), Altersfreigabe.FSK12,
                List.of(), List.of(), null));
    }
}
