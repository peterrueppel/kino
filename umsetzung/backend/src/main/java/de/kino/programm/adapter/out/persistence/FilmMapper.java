package de.kino.programm.adapter.out.persistence;

import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Werbespot;

final class FilmMapper {

    private FilmMapper() {
    }

    static FilmJpaEntity zuJpa(Film film) {
        return new FilmJpaEntity(film.id().value(), film.titel(), film.laufzeit(), film.altersfreigabe(),
                film.verleihvorgaben(),
                film.werbung().stream().map(w -> new WerbespotEmbeddable(w.titel(), w.dauer())).toList(),
                film.filmplakat().map(Filmplakat::adresse).orElse(null));
    }

    static Film zuDomaene(FilmJpaEntity entity) {
        return Film.rekonstituieren(new FilmId(entity.id()), entity.titel(), entity.laufzeit(),
                entity.altersfreigabe(), entity.verleihvorgaben(),
                entity.werbung().stream().map(w -> new Werbespot(w.titel(), w.dauer())).toList(),
                entity.filmplakatAdresse() == null ? null : new Filmplakat(entity.filmplakatAdresse()));
    }
}
