package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

/** Nicht erratbar: zufällig mit 122 Bit. */
public record Auftragsnummer(String value) implements Kennung {

    public Auftragsnummer {
        if (value == null || value.isBlank()) {
            throw new ValidationException("Die Auftragsnummer fehlt");
        }
    }

    public static Auftragsnummer neu() {
        return new Auftragsnummer(UUID.randomUUID().toString());
    }
}
