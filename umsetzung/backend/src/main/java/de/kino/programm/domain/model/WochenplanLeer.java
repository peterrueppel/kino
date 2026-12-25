package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class WochenplanLeer extends DomainException {

    public WochenplanLeer() {
        super("Der Wochenplan enthält keine Vorstellung");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
