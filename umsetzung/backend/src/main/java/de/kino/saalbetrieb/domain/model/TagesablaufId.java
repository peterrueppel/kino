package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record TagesablaufId(UUID value) implements Kennung {

    public TagesablaufId {
        if (value == null) {
            throw new ValidationException("Die TagesablaufId fehlt");
        }
    }

    public static TagesablaufId neu() {
        return new TagesablaufId(UUID.randomUUID());
    }
}
