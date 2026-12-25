package de.kino.programm.application.port.in;

/** Driving Port für den Akteur Kinobesucher. */
public interface WochenplanAnsehen {

    WochenplanAnsicht wochenplanAnzeigen(WochenplanAnzeigenQuery query);
}
