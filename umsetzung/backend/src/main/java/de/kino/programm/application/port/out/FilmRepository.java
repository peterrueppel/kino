package de.kino.programm.application.port.out;

import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import java.util.List;
import java.util.Optional;

public interface FilmRepository {

    Optional<Film> finde(FilmId id);

    void speichere(Film film);

    List<FilmId> findeAlle();
}
