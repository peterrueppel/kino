package de.kino.kartenverkauf.application.service;

import de.kino.InMemory;
import de.kino.kartenverkauf.application.port.out.VorstellungRepository;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public class InMemoryVorstellungRepository extends InMemory<VorstellungId, Vorstellung> implements VorstellungRepository {

    public InMemoryVorstellungRepository() {
        super(Vorstellung::id);
    }

    @Override
    public Optional<VorstellungId> findeZuAuftragsnummer(Auftragsnummer auftragsnummer) {
        return alle().stream().filter(v -> v.findeKauf(auftragsnummer).isPresent()).map(Vorstellung::id).findFirst();
    }

    @Override
    public List<VorstellungId> findeMitAbgelaufenenReservierungen(Instant zeitpunkt) {
        return alle().stream().filter(v -> v.reservierungen().stream().anyMatch(r -> !r.istGueltig(zeitpunkt)))
                .map(Vorstellung::id).toList();
    }
}
