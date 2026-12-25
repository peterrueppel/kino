package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class VorstellungUnbekannt extends DomainException {

    public VorstellungUnbekannt() {
        super("Der Wochenplan enthält diese Vorstellung nicht");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
