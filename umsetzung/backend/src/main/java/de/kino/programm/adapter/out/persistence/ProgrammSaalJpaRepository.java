package de.kino.programm.adapter.out.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface ProgrammSaalJpaRepository extends JpaRepository<ProgrammSaalJpaEntity, UUID> {

    @Query("select s.id from ProgrammSaalJpaEntity s")
    List<UUID> findeAlleIds();
}
