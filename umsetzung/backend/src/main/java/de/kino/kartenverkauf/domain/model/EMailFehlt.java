package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class EMailFehlt extends DomainException {

    public EMailFehlt() {
        super("Online ist eine E-Mail-Adresse nötig");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
