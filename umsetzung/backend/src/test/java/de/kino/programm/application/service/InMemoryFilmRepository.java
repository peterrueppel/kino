package de.kino.programm.application.service;

import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class InMemoryFilmRepository implements FilmRepository {

    private final Map<FilmId, Film> filme = new LinkedHashMap<>();

    @Override
    public Optional<Film> finde(FilmId id) {
        return Optional.ofNullable(filme.get(id));
    }

    @Override
    public void speichere(Film film) {
        filme.put(film.id(), film);
    }

    @Override
    public List<FilmId> findeAlle() {
        return List.copyOf(filme.keySet());
    }

    public int anzahl() {
        return filme.size();
    }
}
