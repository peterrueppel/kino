package de.kino.abrechnung.adapter.out.persistence;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface WochenabrechnungJpaRepository extends JpaRepository<WochenabrechnungJpaEntity, UUID> {

    @Query("select w.id from WochenabrechnungJpaEntity w where w.ersterTag = :ersterTag")
    Optional<UUID> findeIdZuErstemTag(LocalDate ersterTag);
}
