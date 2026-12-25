package de.kino.acceptance.programm;

import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.service.InMemoryFilmRepository;
import de.kino.programm.application.service.WochenplanErstellenService;
import de.kino.shared.domain.DomainException;

/** Zustand eines Szenarios im Kontext Programm: Anwendungsfälle über In-Memory-Fakes und der letzte Fehler. */
public class ProgrammWelt {

    final InMemoryFilmRepository filme = new InMemoryFilmRepository();
    final WochenplanErstellen wochenplanErstellen = new WochenplanErstellenService(filme, events -> { });
    DomainException fehler;

    void versuche(Runnable anwendungsfall) {
        fehler = null;
        try {
            anwendungsfall.run();
        } catch (DomainException e) {
            fehler = e;
        }
    }
}
