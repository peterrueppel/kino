package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.DomainException;

public class KinowocheBereitsAbgerechnet extends DomainException {

    public KinowocheBereitsAbgerechnet() {
        super("Die Kinowoche ist schon abgerechnet");
    }

    @Override
    public String kontext() {
        return "abrechnung";
    }
}
