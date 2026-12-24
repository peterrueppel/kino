package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class FilmtitelFehlt extends DomainException {

    public FilmtitelFehlt() {
        super("Der Titel ist nicht leer");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
