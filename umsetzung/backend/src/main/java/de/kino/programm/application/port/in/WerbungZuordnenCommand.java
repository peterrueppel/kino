package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Werbespot;
import java.util.List;

public record WerbungZuordnenCommand(FilmId filmId, List<Werbespot> werbung) {
}
