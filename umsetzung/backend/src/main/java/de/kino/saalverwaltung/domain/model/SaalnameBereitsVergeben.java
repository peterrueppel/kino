package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.DomainException;

public class SaalnameBereitsVergeben extends DomainException {

    public SaalnameBereitsVergeben() {
        super("Es gibt schon einen Saal mit diesem Namen");
    }

    @Override
    public String kontext() {
        return "saalverwaltung";
    }
}
