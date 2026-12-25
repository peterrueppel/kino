package de.kino.programm.domain.model;

/** Öffentlich verkauft werden nur FILMVORSTELLUNG und KONZERT, alle anderen sind geschlossen. */
public enum Veranstaltungsart {
    FILMVORSTELLUNG, KONZERT, SCHULVERANSTALTUNG, PRESSEVERANSTALTUNG, FIRMENVERANSTALTUNG;

    public boolean oeffentlich() {
        return this == FILMVORSTELLUNG || this == KONZERT;
    }
}
