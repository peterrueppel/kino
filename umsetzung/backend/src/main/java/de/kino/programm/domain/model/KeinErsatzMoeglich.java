package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class KeinErsatzMoeglich extends DomainException {

    public KeinErsatzMoeglich() {
        super("Es gibt keine wegen Saalumbaus abgesetzte Vorstellung, die noch zu ersetzen ist");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
