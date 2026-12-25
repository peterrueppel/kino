package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class SitzplatzBereitsVergeben extends DomainException {

    public SitzplatzBereitsVergeben() {
        super("Mindestens ein Sitzplatz ist schon vergeben");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
