package de.kino.kartenverkauf.domain.model;

import java.util.List;

public record ReservierungenAufgehoben(VorstellungId vorstellungId, List<ReservierungId> reservierungIds) {
}
