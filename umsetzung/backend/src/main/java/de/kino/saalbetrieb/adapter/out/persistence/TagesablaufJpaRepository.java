package de.kino.saalbetrieb.adapter.out.persistence;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface TagesablaufJpaRepository extends JpaRepository<TagesablaufJpaEntity, UUID> {

    @Query("select distinct t.id from TagesablaufJpaEntity t join t.ablaufpunkte p where p.vorstellungId = :vorstellungId")
    Optional<UUID> findeIdZuVorstellung(UUID vorstellungId);

    @Query("select t.id from TagesablaufJpaEntity t where t.saalId = :saalId and t.tag = :tag")
    Optional<UUID> findeIdZuSaalUndTag(UUID saalId, LocalDate tag);

    @Query("select t.id from TagesablaufJpaEntity t where t.tag = :tag")
    List<UUID> findeIdsZuTag(LocalDate tag);
}
