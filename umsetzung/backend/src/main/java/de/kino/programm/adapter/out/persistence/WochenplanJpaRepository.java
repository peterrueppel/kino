package de.kino.programm.adapter.out.persistence;

import de.kino.programm.domain.model.WochenplanStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface WochenplanJpaRepository extends JpaRepository<WochenplanJpaEntity, UUID> {

    @Query("select w.id from WochenplanJpaEntity w where w.ersterTag between :von and :bis")
    Optional<UUID> findeIdMitErstemTagZwischen(LocalDate von, LocalDate bis);

    @Query("select w.ersterTag from WochenplanJpaEntity w where w.id = :id")
    Optional<LocalDate> findeErstenTag(UUID id);

    @Query("select w.id from WochenplanJpaEntity w where w.status = :status and w.ersterTag >= :von order by w.ersterTag")
    List<UUID> findeIdsMitStatusAb(WochenplanStatus status, LocalDate von);
}
