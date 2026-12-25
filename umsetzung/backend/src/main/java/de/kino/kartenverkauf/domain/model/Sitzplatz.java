package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.ValidationException;

public record Sitzplatz(String reihe, long nummer) {

    public Sitzplatz {
        if (reihe == null || reihe.isBlank()) {
            throw new ValidationException("Die Reihe eines Sitzplatzes fehlt");
        }
        if (nummer < 1) {
            throw new ValidationException("Die Nummer eines Sitzplatzes ist mindestens 1");
        }
    }
}
