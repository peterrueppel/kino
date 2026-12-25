package de.kino.saalverwaltung.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface SaalJpaRepository extends JpaRepository<SaalJpaEntity, UUID> {
}
