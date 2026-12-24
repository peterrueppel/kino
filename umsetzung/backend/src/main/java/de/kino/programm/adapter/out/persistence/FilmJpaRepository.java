package de.kino.programm.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface FilmJpaRepository extends JpaRepository<FilmJpaEntity, UUID> {
}
