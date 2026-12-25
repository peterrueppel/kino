package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class KinokarteNichtGueltig extends DomainException {

    public KinokarteNichtGueltig() {
        super("Mindestens eine Kinokarte ist nicht mehr gültig");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
