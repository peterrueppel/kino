package de.kino.kartenverkauf.domain.model;

import java.time.Instant;
import java.util.List;

public record SitzplaetzeReserviert(VorstellungId vorstellungId, ReservierungId reservierungId, List<Sitzplatz> sitzplaetze, Instant gueltigBis) {
}
