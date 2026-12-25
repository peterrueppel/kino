package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class BeginnAusserhalbDerKinowoche extends DomainException {

    public BeginnAusserhalbDerKinowoche() {
        super("Der Beginn liegt nicht in der Kinowoche des Wochenplans");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
