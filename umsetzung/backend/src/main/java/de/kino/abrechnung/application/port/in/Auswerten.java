package de.kino.abrechnung.application.port.in;

import java.util.List;

/** Driving Port für den Akteur Kinomanager. */
public interface Auswerten {

    List<Auslastung> auslastungAnzeigen(AuslastungAnzeigenQuery query);
}
