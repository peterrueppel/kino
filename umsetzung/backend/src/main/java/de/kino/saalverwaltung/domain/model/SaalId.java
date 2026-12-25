package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record SaalId(UUID value) implements Kennung {

    public SaalId {
        if (value == null) {
            throw new ValidationException("Die SaalId fehlt");
        }
    }

    public static SaalId neu() {
        return new SaalId(UUID.randomUUID());
    }
}
