package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class FilmOderTitelFehlt extends DomainException {

    public FilmOderTitelFehlt() {
        super("Es fehlt ein Film oder ein eigener Titel mit Dauer");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
