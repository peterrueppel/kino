package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.DomainException;

public class KeinEinlass extends DomainException {

    public KeinEinlass() {
        super("Für diese Vorstellung ist gerade kein Einlass");
    }

    @Override
    public String kontext() {
        return "saalbetrieb";
    }
}
