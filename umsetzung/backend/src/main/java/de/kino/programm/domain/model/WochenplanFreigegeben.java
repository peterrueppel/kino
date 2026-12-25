package de.kino.programm.domain.model;

import java.time.LocalDate;
import java.util.List;

public record WochenplanFreigegeben(WochenplanId wochenplanId, LocalDate ersterTag, List<FreigegebeneVorstellung> vorstellungen) {
}
