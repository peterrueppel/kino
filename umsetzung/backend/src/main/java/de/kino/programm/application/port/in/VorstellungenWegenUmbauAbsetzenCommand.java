package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.SaalId;
import java.time.LocalDate;

public record VorstellungenWegenUmbauAbsetzenCommand(SaalId saalId, LocalDate umbauAb) {
}
