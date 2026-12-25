package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.DomainException;

public class KinowocheNichtBeendet extends DomainException {

    public KinowocheNichtBeendet() {
        super("Die Kinowoche ist noch nicht zu Ende");
    }

    @Override
    public String kontext() {
        return "abrechnung";
    }
}
