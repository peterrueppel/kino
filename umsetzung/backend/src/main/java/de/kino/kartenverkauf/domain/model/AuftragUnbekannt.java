package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class AuftragUnbekannt extends DomainException {

    public AuftragUnbekannt() {
        super("Den Auftrag gibt es nicht");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
