package de.kino.programm.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record WochenplanId(UUID value) implements Kennung {

    public WochenplanId {
        if (value == null) {
            throw new ValidationException("Die WochenplanId fehlt");
        }
    }

    public static WochenplanId neu() {
        return new WochenplanId(UUID.randomUUID());
    }
}
