package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

/** Nicht erratbar: zufällig mit 122 Bit. */
public record Kartennummer(String value) implements Kennung {

    public Kartennummer {
        if (value == null || value.isBlank()) {
            throw new ValidationException("Die Kartennummer fehlt");
        }
    }

    public static Kartennummer neu() {
        return new Kartennummer(UUID.randomUUID().toString());
    }
}
