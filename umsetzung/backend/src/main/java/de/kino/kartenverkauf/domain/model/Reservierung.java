package de.kino.kartenverkauf.domain.model;

import java.time.Instant;
import java.util.List;

/** Hält Plätze während eines laufenden Kaufs. */
public record Reservierung(ReservierungId id, List<Sitzplatz> sitzplaetze, Instant gueltigBis) {

    public Reservierung {
        sitzplaetze = List.copyOf(sitzplaetze);
    }

    public boolean istGueltig(Instant jetzt) {
        return jetzt.isBefore(gueltigBis);
    }
}
