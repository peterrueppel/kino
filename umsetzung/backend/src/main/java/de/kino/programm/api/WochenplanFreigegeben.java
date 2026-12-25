package de.kino.programm.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record WochenplanFreigegeben(UUID wochenplanId, LocalDate ersterTag, List<FreigegebeneVorstellung> vorstellungen) {
}
