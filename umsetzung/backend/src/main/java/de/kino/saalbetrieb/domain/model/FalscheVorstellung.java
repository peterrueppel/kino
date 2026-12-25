package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class FalscheVorstellung extends DomainException {

    public FalscheVorstellung() {
        super("Die Kinokarte gilt für eine andere Vorstellung");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
