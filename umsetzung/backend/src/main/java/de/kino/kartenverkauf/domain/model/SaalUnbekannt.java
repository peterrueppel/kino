package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class SaalUnbekannt extends DomainException {

    public SaalUnbekannt() {
        super("Den Saal gibt es nicht");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
