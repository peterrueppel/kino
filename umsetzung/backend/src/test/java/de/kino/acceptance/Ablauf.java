package de.kino.acceptance;

import de.kino.TestUhr;
import de.kino.shared.domain.DomainException;

/** Was alle Kontexte in einem Szenario teilen: die Uhr und der letzte fachliche Fehler. */
public class Ablauf {

    public final TestUhr uhr = new TestUhr();
    public DomainException fehler;

    public void versuche(Runnable anwendungsfall) {
        fehler = null;
        try {
            anwendungsfall.run();
        } catch (DomainException e) {
            fehler = e;
        }
    }
}
