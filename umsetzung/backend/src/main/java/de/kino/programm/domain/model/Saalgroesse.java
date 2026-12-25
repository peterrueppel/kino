package de.kino.programm.domain.model;

import de.kino.shared.domain.ValidationException;
import java.time.LocalDate;

/** Anzahl der Plätze eines Saals, gültig ab einem Tag. */
public record Saalgroesse(LocalDate gueltigAb, long platzanzahl) {

    public Saalgroesse {
        if (gueltigAb == null) {
            throw new ValidationException("Der erste Tag der Saalgröße fehlt");
        }
        if (platzanzahl < 1) {
            throw new ValidationException("Ein Saal hat mindestens einen Platz");
        }
    }
}
