package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;

/** Ohne Filmplakat (null) wird das bisherige entfernt. */
public record FilmplakatZuordnenCommand(FilmId filmId, Filmplakat filmplakat) {
}
