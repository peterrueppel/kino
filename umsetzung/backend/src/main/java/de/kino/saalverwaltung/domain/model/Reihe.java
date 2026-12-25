package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.ValidationException;

public record Reihe(String bezeichnung, long anzahlPlaetze) {

    public Reihe {
        if (bezeichnung == null || bezeichnung.isBlank()) {
            throw new ValidationException("Die Bezeichnung einer Reihe ist nicht leer");
        }
        if (anzahlPlaetze < 1) {
            throw new ValidationException("Eine Reihe hat mindestens einen Platz");
        }
    }
}
