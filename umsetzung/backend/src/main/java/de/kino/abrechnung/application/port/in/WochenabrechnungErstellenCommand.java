package de.kino.abrechnung.application.port.in;

import java.time.LocalDate;

public record WochenabrechnungErstellenCommand(LocalDate ersterTag) {
}
