package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class SaalAmTagNichtVerfuegbar extends DomainException {

    public SaalAmTagNichtVerfuegbar() {
        super("Der Saal ist an diesem Tag noch nicht eingerichtet");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
