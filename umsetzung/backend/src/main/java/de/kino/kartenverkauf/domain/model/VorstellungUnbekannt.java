package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class VorstellungUnbekannt extends DomainException {

    public VorstellungUnbekannt() {
        super("Die Vorstellung gibt es nicht");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
