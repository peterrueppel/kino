package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.DomainException;

public class UmbauAmSelbenTagVorhanden extends DomainException {

    public UmbauAmSelbenTagVorhanden() {
        super("Ab diesem Tag gilt schon eine Bestuhlung");
    }

    @Override
    public String kontext() {
        return "saalverwaltung";
    }
}
