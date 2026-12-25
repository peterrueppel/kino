package de.kino.programm.domain.model;

import de.kino.shared.domain.DomainException;

public class FilmUnbekannt extends DomainException {

    public FilmUnbekannt() {
        super("Den Film gibt es nicht");
    }

    @Override
    public String kontext() {
        return "programm";
    }
}
