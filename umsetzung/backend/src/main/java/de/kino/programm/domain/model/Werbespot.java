package de.kino.programm.domain.model;

import de.kino.shared.domain.ValidationException;
import java.time.Duration;

/** Einzelne Werbung mit Titel und Dauer, die vor einem Film läuft. */
public record Werbespot(String titel, Duration dauer) {

    public Werbespot {
        if (titel == null || titel.isBlank()) {
            throw new ValidationException("Der Titel eines Werbespots ist nicht leer");
        }
        if (dauer == null || !dauer.isPositive()) {
            throw new ValidationException("Die Dauer eines Werbespots ist positiv");
        }
    }
}
