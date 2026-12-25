package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class ReservierungAbgelaufen extends DomainException {

    public ReservierungAbgelaufen() {
        super("Die Reservierung ist abgelaufen");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
