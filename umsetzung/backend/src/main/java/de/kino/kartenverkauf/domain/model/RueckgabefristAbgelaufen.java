package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class RueckgabefristAbgelaufen extends DomainException {

    public RueckgabefristAbgelaufen() {
        super("Die Rückgabefrist endet 1 Stunde vor Beginn");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
