package de.kino.programm.domain.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class FilmTest {

    @Test
    @DisplayName("FilmAnlegen: Film ohne Verleihvorgaben und Werbung, FilmAngelegt wird gemeldet")
    void filmWirdAngelegt() {
        Film film = Film.filmAnlegen("Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16);

        assertThat(film.titel()).isEqualTo("Pulp Fiction");
        assertThat(film.laufzeit()).isEqualTo(Duration.ofMinutes(154));
        assertThat(film.altersfreigabe()).isEqualTo(Altersfreigabe.FSK16);
        assertThat(film.verleihvorgaben()).isEmpty();
        assertThat(film.werbung()).isEmpty();
        assertThat(film.entnehmeEvents()).containsExactly(new FilmAngelegt(film.id(), "Pulp Fiction"));
    }

    @Test
    @DisplayName("INV-1: eine Laufzeit von genau 6 Stunden gelingt")
    void laufzeitVonGenauSechsStundenGelingt() {
        Film film = Film.filmAnlegen("Pulp Fiction", Duration.ofHours(6), Altersfreigabe.FSK16);

        assertThat(film.laufzeit()).isEqualTo(Duration.ofHours(6));
    }

    @ParameterizedTest
    @ValueSource(strings = {"PT0S", "PT6H1M", "PT-1M"})
    @DisplayName("INV-1: UngueltigeLaufzeit")
    void ungueltigeLaufzeitWirdAbgelehnt(String laufzeit) {
        assertThatThrownBy(() -> Film.filmAnlegen("Pulp Fiction", Duration.parse(laufzeit), Altersfreigabe.FSK16))
                .isInstanceOf(UngueltigeLaufzeit.class);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   "})
    @DisplayName("INV-2: FilmtitelFehlt")
    void leererTitelWirdAbgelehnt(String titel) {
        assertThatThrownBy(() -> Film.filmAnlegen(titel, Duration.ofMinutes(154), Altersfreigabe.FSK16))
                .isInstanceOf(FilmtitelFehlt.class);
    }

    @Test
    @DisplayName("FilmplakatZuordnen: ersetzt, entfernt ohne Angabe und bleibt beim Korrigieren")
    void filmplakatWirdZugeordnet() {
        Film film = Film.filmAnlegen("Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16);
        film.entnehmeEvents();
        Filmplakat neues = new Filmplakat("https://filmplakate.example/neu.jpg");

        film.filmplakatZuordnen(new Filmplakat("https://filmplakate.example/alt.jpg"));
        film.filmplakatZuordnen(neues);
        assertThat(film.entnehmeEvents())
                .containsExactly(new FilmplakatZugeordnet(film.id()), new FilmplakatZugeordnet(film.id()));
        film.filmKorrigieren("Pulp Fiction (OmU)", Duration.ofMinutes(154), Altersfreigabe.FSK16);
        assertThat(film.filmplakat()).contains(neues);

        film.filmplakatZuordnen(null);
        assertThat(film.filmplakat()).isEmpty();
    }

    @Test
    @DisplayName("dauerAlsFilmvorstellung: Werbung plus 10 Minuten Eisverkauf plus Laufzeit")
    void dauerAlsFilmvorstellungEnthaeltWerbungUndEisverkauf() {
        Film film = Film.rekonstituieren(FilmId.neu(), "Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16,
                List.of(), List.of(new Werbespot("Limonade", Duration.ofSeconds(45)),
                        new Werbespot("Popcorn", Duration.ofMinutes(15))), null);

        assertThat(film.dauerAlsFilmvorstellung()).isEqualTo(Duration.ofMinutes(179).plusSeconds(45));
    }

    @Test
    @DisplayName("dauerAlsFilmvorstellung: ohne Werbung nur Eisverkauf und Laufzeit")
    void dauerAlsFilmvorstellungOhneWerbung() {
        Film film = Film.filmAnlegen("Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16);

        assertThat(film.dauerAlsFilmvorstellung()).isEqualTo(Duration.ofMinutes(164));
    }
}
