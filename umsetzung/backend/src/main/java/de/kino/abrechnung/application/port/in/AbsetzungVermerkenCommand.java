package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.VorstellungId;

public record AbsetzungVermerkenCommand(VorstellungId vorstellungId) {
}
