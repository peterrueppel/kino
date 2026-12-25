package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class BeginnNichtInDerZukunft extends DomainException {

    public BeginnNichtInDerZukunft() {
        super("Eine Zusatzvorstellung beginnt in der Zukunft");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
