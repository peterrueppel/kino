package de.kino.saalverwaltung.adapter.out.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface SaalJpaRepository extends JpaRepository<SaalJpaEntity, UUID> {

    @Query("select s.id from SaalverwaltungSaal s where s.vergleichsname = :vergleichsname")
    Optional<UUID> findeIdZuVergleichsname(String vergleichsname);
}
