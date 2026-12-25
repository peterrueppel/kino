package de.kino.kartenverkauf.application.port.out;

import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface VorstellungRepository {

    /** In einem Command bleibt die Vorstellung bis zu dessen Ende für andere Commands gesperrt. */
    Optional<Vorstellung> finde(VorstellungId id);

    void speichere(Vorstellung vorstellung);

    Optional<VorstellungId> findeZuAuftragsnummer(Auftragsnummer auftragsnummer);

    /** @param tag Kalendertag in der Ortszeit des Kinos */
    List<VorstellungId> findeAmTag(LocalDate tag);

    List<VorstellungId> findeMitAbgelaufenenReservierungen(Instant zeitpunkt);
}
