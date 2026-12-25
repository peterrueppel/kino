package de.kino.saalbetrieb.application.port.in;

/** Driving Port für das System: Folgen von Änderungen in Programm und Kartenverkauf. */
public interface ProgrammUndVerkaeufeUebernehmen {

    void tagesablaufErstellen(TagesablaufErstellenCommand command);

    /** Gibt es für Saal und Tag noch keinen Tagesablauf, wird er zuerst leer erstellt. */
    void vorstellungErgaenzen(VorstellungErgaenzenCommand command);

    void vorstellungStreichen(VorstellungStreichenCommand command);

    void kinokarteBereitstellen(KinokarteBereitstellenCommand command);

    void kinokarteSperren(KinokarteSperrenCommand command);
}
