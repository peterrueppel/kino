package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class KartenpreisUnzulaessig extends DomainException {

    public KartenpreisUnzulaessig() {
        super("Geschlossene Veranstaltungen haben keinen Kartenpreis");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
