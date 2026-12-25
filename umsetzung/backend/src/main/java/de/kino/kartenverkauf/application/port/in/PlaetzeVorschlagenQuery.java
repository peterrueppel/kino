package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.VorstellungId;

public record PlaetzeVorschlagenQuery(VorstellungId vorstellungId, long anzahl) {
}
