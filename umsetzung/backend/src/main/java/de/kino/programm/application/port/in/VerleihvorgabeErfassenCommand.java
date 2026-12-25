package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;

public record VerleihvorgabeErfassenCommand(FilmId filmId, String vorgabe) {
}
