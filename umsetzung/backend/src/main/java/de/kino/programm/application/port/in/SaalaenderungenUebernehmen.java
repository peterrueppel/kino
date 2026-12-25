package de.kino.programm.application.port.in;

/** Driving Port für das System: Folgen von Änderungen in der Saalverwaltung. */
public interface SaalaenderungenUebernehmen {

    void saalUebernehmen(SaalUebernehmenCommand command);

    void saalgroesseAnpassen(SaalgroesseAnpassenCommand command);

    /** Gilt für jeden freigegebenen Wochenplan ab dem Umbautag. Erst nach saalgroesseAnpassen aufrufen. */
    void vorstellungenWegenUmbauAbsetzen(VorstellungenWegenUmbauAbsetzenCommand command);
}
