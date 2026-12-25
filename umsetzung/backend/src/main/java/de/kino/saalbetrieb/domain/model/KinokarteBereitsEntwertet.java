package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class KinokarteBereitsEntwertet extends DomainException {

    public KinokarteBereitsEntwertet() {
        super("Die Kinokarte wurde schon entwertet");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
