package de.kino.shared.adapter.event;

/** Nimmt Events anderer Kontexte entgegen. Wird als Bean von der {@link Ereigniszustellung} gefunden. */
public interface Ereignisempfaenger {

    Empfaenge empfaenge();
}
