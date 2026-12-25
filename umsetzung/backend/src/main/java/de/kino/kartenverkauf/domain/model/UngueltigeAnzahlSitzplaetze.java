package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class UngueltigeAnzahlSitzplaetze extends DomainException {

    public UngueltigeAnzahlSitzplaetze() {
        super("Eine Reservierung umfasst 1 bis 10 verschiedene Sitzplätze");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
