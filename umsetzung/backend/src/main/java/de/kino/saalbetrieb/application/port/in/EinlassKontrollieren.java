package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.Einlass;
import java.util.List;

/** Driving Port für den Akteur Einlasser. */
public interface EinlassKontrollieren {

    /** Jeder Einlass, der noch nicht zu Ende ist, von Vorstellungen bis zum Ende des nächsten Tages. */
    List<Einlass> einlassAnzeigen();

    void kinokarteEntwerten(KinokarteEntwertenCommand command);
}
