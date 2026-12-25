package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.SaalId;
import java.time.LocalDate;

public record TagesablaufplanAnzeigenQuery(SaalId saalId, LocalDate tag) {
}
