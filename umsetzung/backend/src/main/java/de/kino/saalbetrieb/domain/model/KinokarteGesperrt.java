package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class KinokarteGesperrt extends DomainException {

    public KinokarteGesperrt() {
        super("Die Kinokarte wurde zurückgegeben");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
