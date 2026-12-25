package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class VorstellungBereitsAbgesetzt extends DomainException {

    public VorstellungBereitsAbgesetzt() {
        super("Die Vorstellung ist schon abgesetzt");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
