package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class VorstellungBereitsBegonnen extends DomainException {

    public VorstellungBereitsBegonnen() {
        super("Die Vorstellung hat schon begonnen");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
