package de.kino.programm.adapter.in.web;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.Filmplakat;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

/** Schema FilmAuswahl des API-Vertrags. */
public record FilmAuswahl(
        UUID filmId,
        String titel,
        Duration laufzeit,
        Altersfreigabe altersfreigabe,
        List<String> verleihvorgaben,
        List<Werbespot> werbung,
        Duration dauerAlsFilmvorstellung,
        Filmplakat filmplakat) {

    static FilmAuswahl von(de.kino.programm.application.port.in.FilmAuswahl film) {
        return new FilmAuswahl(film.filmId().value(), film.titel(), film.laufzeit(), film.altersfreigabe(),
                film.verleihvorgaben(), film.werbung().stream().map(Werbespot::von).toList(),
                film.dauerAlsFilmvorstellung(), film.filmplakat());
    }
}
