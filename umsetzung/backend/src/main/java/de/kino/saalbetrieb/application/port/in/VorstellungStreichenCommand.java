package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.VorstellungId;

public record VorstellungStreichenCommand(VorstellungId vorstellungId) {
}
