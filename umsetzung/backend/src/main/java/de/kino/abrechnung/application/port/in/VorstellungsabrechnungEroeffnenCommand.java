package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.VorstellungId;
import java.time.Instant;

public record VorstellungsabrechnungEroeffnenCommand(VorstellungId vorstellungId, String titel, Instant beginn, long platzanzahl) {
}
