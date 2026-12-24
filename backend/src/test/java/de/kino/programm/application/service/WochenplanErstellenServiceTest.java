package de.kino.programm.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmAngelegt;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.FilmtitelFehlt;
import de.kino.programm.domain.model.UngueltigeLaufzeit;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class WochenplanErstellenServiceTest {

    private final InMemoryFilmRepository filme = new InMemoryFilmRepository();
    private final List<Object> gemeldet = new ArrayList<>();
    private final WochenplanErstellenService service = new WochenplanErstellenService(filme, gemeldet::addAll);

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
}
