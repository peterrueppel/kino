package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import java.time.Duration;

public record FilmKorrigierenCommand(FilmId filmId, String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
}
