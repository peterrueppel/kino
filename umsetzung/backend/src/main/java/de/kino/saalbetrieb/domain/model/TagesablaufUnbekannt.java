package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class TagesablaufUnbekannt extends DomainException {

    public TagesablaufUnbekannt() {
        super("Für diesen Saal und Tag gibt es keinen Tagesablauf");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
