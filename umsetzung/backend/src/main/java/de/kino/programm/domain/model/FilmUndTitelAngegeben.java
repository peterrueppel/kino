package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class FilmUndTitelAngegeben extends DomainException {

    public FilmUndTitelAngegeben() {
        super("Neben einem Film sind weder Titel noch Dauer erlaubt");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
