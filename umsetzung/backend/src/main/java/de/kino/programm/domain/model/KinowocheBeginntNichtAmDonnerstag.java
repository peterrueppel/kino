package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class KinowocheBeginntNichtAmDonnerstag extends DomainException {

    public KinowocheBeginntNichtAmDonnerstag() {
        super("Der erste Tag ist kein Donnerstag");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
