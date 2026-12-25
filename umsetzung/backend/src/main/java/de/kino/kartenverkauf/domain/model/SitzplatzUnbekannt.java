package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class SitzplatzUnbekannt extends DomainException {

    public SitzplatzUnbekannt() {
        super("Den Sitzplatz gibt es im Saalplan nicht");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
