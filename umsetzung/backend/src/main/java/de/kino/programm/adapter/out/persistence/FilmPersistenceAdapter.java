package de.kino.programm.adapter.out.persistence;

import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class FilmPersistenceAdapter implements FilmRepository {

    private final FilmJpaRepository jpa;

    FilmPersistenceAdapter(FilmJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<Film> finde(FilmId id) {
        return jpa.findById(id.value()).map(FilmMapper::zuDomaene);
    }

    @Override
    public void speichere(Film film) {
        jpa.save(FilmMapper.zuJpa(film));
    }

    @Override
    public List<FilmId> findeAlle() {
        return jpa.findeAlleIds().stream().map(FilmId::new).toList();
    }
}
