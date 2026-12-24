package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class UngueltigeLaufzeit extends DomainException {

    public UngueltigeLaufzeit() {
        super("Die Laufzeit ist positiv und höchstens 6 Stunden");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
