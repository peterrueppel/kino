package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record VorstellungId(UUID value) implements Kennung {

    public VorstellungId {
        if (value == null) {
            throw new ValidationException("Die VorstellungId fehlt");
        }
    }

    public static VorstellungId neu() {
        return new VorstellungId(UUID.randomUUID());
    }
}
