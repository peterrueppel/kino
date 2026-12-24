package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.Altersfreigabe;
import java.time.Duration;

public record FilmAnlegenCommand(String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
}
