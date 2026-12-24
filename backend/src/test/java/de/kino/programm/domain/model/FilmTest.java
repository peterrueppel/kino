package de.kino.programm.domain.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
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
}
