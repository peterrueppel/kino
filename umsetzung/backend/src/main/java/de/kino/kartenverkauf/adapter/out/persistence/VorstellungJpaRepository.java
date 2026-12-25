package de.kino.kartenverkauf.adapter.out.persistence;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface VorstellungJpaRepository extends JpaRepository<VorstellungJpaEntity, UUID> {

    @Query("select v.id from KartenverkaufVorstellung v join v.kaeufe k where k.auftragsnummer = :auftragsnummer")
    Optional<UUID> findeIdZuAuftragsnummer(String auftragsnummer);

    @Query("select v.id from KartenverkaufVorstellung v where v.beginn >= :von and v.beginn < :vor")
    List<UUID> findeIdsMitBeginn(Instant von, Instant vor);

    @Query("select distinct v.id from KartenverkaufVorstellung v join v.reservierungen r where r.gueltigBis <= :zeitpunkt")
    List<UUID> findeIdsMitAbgelaufenenReservierungen(Instant zeitpunkt);
}
