package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class UngueltigeDauer extends DomainException {

    public UngueltigeDauer() {
        super("Eine Vorstellung dauert länger als null und höchstens 24 Stunden");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
