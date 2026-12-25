package de.kino.programm.adapter.out.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface FilmJpaRepository extends JpaRepository<FilmJpaEntity, UUID> {

    @Query("select f.id from FilmJpaEntity f")
    List<UUID> findeAlleIds();
}
