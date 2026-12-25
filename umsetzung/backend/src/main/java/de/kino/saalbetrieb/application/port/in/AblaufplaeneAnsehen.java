package de.kino.saalbetrieb.application.port.in;

/** Driving Port für den Akteur Betriebsmitarbeiter. */
public interface AblaufplaeneAnsehen {

    Tagesablaufplan tagesablaufplanAnzeigen(TagesablaufplanAnzeigenQuery query);

    Gesamtablaufplan gesamtablaufplanAnzeigen(GesamtablaufplanAnzeigenQuery query);
}
