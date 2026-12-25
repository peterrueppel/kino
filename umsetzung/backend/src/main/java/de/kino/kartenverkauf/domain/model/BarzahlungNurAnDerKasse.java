package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class BarzahlungNurAnDerKasse extends DomainException {

    public BarzahlungNurAnDerKasse() {
        super("Bar bezahlt wird nur an der Kasse");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
