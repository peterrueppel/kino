package de.kino.kartenverkauf.application.port.in;

/** Driving Port für das System: Folgen von Änderungen in Saalverwaltung und Programm. */
public interface ProgrammUndSaalaenderungenUebernehmen {

    void saalUebernehmen(SaalUebernehmenCommand command);

    void bestuhlungErgaenzen(BestuhlungErgaenzenCommand command);

    void vorstellungUebernehmen(VorstellungUebernehmenCommand command);

    /** Unbekannte Vorstellungen sind geschlossene Veranstaltungen und werden ignoriert. */
    void vorstellungSchliessen(VorstellungSchliessenCommand command);
}
