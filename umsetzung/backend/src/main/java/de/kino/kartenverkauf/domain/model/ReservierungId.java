package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record ReservierungId(UUID value) implements Kennung {

    public ReservierungId {
        if (value == null) {
            throw new ValidationException("Die ReservierungId fehlt");
        }
    }

    public static ReservierungId neu() {
        return new ReservierungId(UUID.randomUUID());
    }
}
