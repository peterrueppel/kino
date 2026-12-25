package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.WochenplanId;
import java.time.LocalDate;
import java.util.List;

public record WochenplanAnsicht(WochenplanId wochenplanId, LocalDate ersterTag, List<WochenplanEintrag> eintraege) {
}
