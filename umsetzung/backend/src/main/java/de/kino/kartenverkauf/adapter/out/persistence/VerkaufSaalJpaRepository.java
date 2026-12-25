package de.kino.kartenverkauf.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface VerkaufSaalJpaRepository extends JpaRepository<VerkaufSaalJpaEntity, UUID> {
}
