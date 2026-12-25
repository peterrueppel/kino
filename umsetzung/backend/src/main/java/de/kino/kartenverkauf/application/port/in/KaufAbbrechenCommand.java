package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.ReservierungId;
import de.kino.kartenverkauf.domain.model.VorstellungId;

public record KaufAbbrechenCommand(VorstellungId vorstellungId, ReservierungId reservierungId) {
}
