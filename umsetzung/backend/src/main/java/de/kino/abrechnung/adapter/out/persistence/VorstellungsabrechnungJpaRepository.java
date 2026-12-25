package de.kino.abrechnung.adapter.out.persistence;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface VorstellungsabrechnungJpaRepository extends JpaRepository<VorstellungsabrechnungJpaEntity, UUID> {

    @Query("select v.id from VorstellungsabrechnungJpaEntity v where v.beginn >= :von and v.beginn < :vor")
    List<UUID> findeIdsMitBeginn(Instant von, Instant vor);
}
