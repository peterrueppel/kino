package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;

/** Driving Port für den Akteur Kinomanager. */
public interface WochenplanErstellen {

    FilmId filmAnlegen(FilmAnlegenCommand command);
}
