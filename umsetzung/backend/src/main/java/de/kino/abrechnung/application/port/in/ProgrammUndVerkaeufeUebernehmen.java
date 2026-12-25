package de.kino.abrechnung.application.port.in;

/** Driving Port für das System: Folgen von Änderungen in Programm und Kartenverkauf. */
public interface ProgrammUndVerkaeufeUebernehmen {

    void vorstellungsabrechnungEroeffnen(VorstellungsabrechnungEroeffnenCommand command);

    void verkaufVerbuchen(VerkaufVerbuchenCommand command);

    void rueckgabeVerbuchen(RueckgabeVerbuchenCommand command);

    /** Unbekannte Vorstellungen sind geschlossene Veranstaltungen und werden ignoriert. */
    void absetzungVermerken(AbsetzungVermerkenCommand command);
}
