package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.Ablaufpunkt;
import de.kino.saalbetrieb.domain.model.SaalId;
import java.time.LocalDate;
import java.util.List;

public record VorstellungErgaenzenCommand(SaalId saalId, String saalName, LocalDate tag, List<Ablaufpunkt> ablaufpunkte) {
}
