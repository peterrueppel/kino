package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class WochenplanUnbekannt extends DomainException {

    public WochenplanUnbekannt() {
        super("Für diese Kinowoche gibt es keinen Wochenplan");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
