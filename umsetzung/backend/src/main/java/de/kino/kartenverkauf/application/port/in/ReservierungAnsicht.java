package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.ReservierungId;
import java.time.Instant;

/** Laufende Reservierung für den, der gerade kauft. */
public record ReservierungAnsicht(ReservierungId reservierungId, Instant gueltigBis) {
}
