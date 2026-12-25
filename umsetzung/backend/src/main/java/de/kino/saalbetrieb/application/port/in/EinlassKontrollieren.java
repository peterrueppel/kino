package de.kino.saalbetrieb.application.port.in;

/** Driving Port für den Akteur Einlasser. */
public interface EinlassKontrollieren {

    void kinokarteEntwerten(KinokarteEntwertenCommand command);
}
