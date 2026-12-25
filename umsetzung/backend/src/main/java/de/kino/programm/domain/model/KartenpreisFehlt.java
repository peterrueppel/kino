package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class KartenpreisFehlt extends DomainException {

    public KartenpreisFehlt() {
        super("Filmvorstellungen und Konzerte brauchen einen Kartenpreis");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
