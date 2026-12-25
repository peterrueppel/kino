package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class ZahlungAbgelehnt extends DomainException {

    public ZahlungAbgelehnt() {
        super("Die Zahlung wurde abgelehnt");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
