package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class BarerstattungNurAnDerKasse extends DomainException {

    public BarerstattungNurAnDerKasse() {
        super("Bar bezahlte Kinokarten werden nur an der Kasse erstattet");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
