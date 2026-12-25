package de.kino.programm.application.port.in;

import java.time.LocalDate;

public record WochenplanAnlegenCommand(LocalDate ersterTag) {
}
