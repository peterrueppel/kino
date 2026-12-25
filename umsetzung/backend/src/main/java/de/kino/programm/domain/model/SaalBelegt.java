package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class SaalBelegt extends DomainException {

    public SaalBelegt() {
        super("Der Saal ist zu dieser Zeit belegt, einschließlich 20 Minuten Reinigungspause");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
