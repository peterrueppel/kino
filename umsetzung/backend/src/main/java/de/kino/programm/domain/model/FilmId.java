package de.kino.programm.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record FilmId(UUID value) implements Kennung {

    public FilmId {
        if (value == null) {
            throw new ValidationException("Die FilmId fehlt");
        }
    }

    public static FilmId neu() {
        return new FilmId(UUID.randomUUID());
    }
}
