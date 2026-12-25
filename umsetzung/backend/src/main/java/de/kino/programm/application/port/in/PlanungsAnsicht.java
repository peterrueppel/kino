package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanStatus;
import java.time.LocalDate;
import java.util.List;

public record PlanungsAnsicht(WochenplanId wochenplanId, LocalDate ersterTag, WochenplanStatus status, long offenerErsatz,
        List<PlanungsEintrag> eintraege) {
}
