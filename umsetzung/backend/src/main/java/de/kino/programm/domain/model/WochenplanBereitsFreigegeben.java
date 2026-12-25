package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class WochenplanBereitsFreigegeben extends DomainException {

    public WochenplanBereitsFreigegeben() {
        super("Der Wochenplan ist schon freigegeben");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
