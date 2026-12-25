package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class WochenplanExistiertBereits extends DomainException {

    public WochenplanExistiertBereits() {
        super("Für diese Kinowoche gibt es schon einen Wochenplan");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
