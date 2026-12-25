package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class KinokarteUnbekannt extends DomainException {

    public KinokarteUnbekannt() {
        super("Die Kinokarte gibt es nicht");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
