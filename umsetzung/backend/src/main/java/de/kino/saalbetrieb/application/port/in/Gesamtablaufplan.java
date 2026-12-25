package de.kino.saalbetrieb.application.port.in;

import java.time.LocalDate;
import java.util.List;

public record Gesamtablaufplan(LocalDate tag, List<Tagesablaufplan> saele) {
}
