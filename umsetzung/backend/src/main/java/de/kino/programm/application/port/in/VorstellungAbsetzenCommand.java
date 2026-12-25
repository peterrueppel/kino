package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.WochenplanId;

public record VorstellungAbsetzenCommand(WochenplanId wochenplanId, VorstellungId vorstellungId) {
}
