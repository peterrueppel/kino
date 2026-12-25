package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Werbespot;
import java.time.Duration;
import java.util.List;

/** Film mit allem, was der Kinomanager bei der Planung beachtet. */
public record FilmAuswahl(
        FilmId filmId,
        String titel,
        Duration laufzeit,
        Altersfreigabe altersfreigabe,
        List<String> verleihvorgaben,
        List<Werbespot> werbung,
        Duration dauerAlsFilmvorstellung,
        Filmplakat filmplakat) {

    public FilmAuswahl {
        verleihvorgaben = List.copyOf(verleihvorgaben);
        werbung = List.copyOf(werbung);
    }
}
