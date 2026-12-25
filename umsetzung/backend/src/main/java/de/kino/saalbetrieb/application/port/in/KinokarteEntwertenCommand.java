package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.VorstellungId;

public record KinokarteEntwertenCommand(Kartennummer kartennummer, VorstellungId vorstellungId) {
}
