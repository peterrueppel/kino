package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class WochenplanNichtFreigegeben extends DomainException {

    public WochenplanNichtFreigegeben() {
        super("Der Wochenplan ist noch nicht freigegeben");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
