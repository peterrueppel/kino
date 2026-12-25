package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.DomainException;

public class VorstellungNichtBuchbar extends DomainException {

    public VorstellungNichtBuchbar() {
        super("Für diese Vorstellung werden keine Kinokarten mehr verkauft");
    }

    @Override
    public String kontext() {
        return "kartenverkauf";
    }
}
