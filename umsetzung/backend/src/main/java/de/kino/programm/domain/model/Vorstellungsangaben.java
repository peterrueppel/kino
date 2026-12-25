package de.kino.programm.domain.model;

import java.time.Duration;
import java.time.Instant;

/**
 * Angaben des Kinomanagers zu einer Vorstellung: entweder ein Film oder ein eigener Titel mit Dauer.
 * Ein leerer Titel gilt als nicht angegeben.
 */
public record Vorstellungsangaben(Veranstaltungsart art, SaalId saalId, Instant beginn, FilmId filmId, String titel,
        Duration dauer, Geldbetrag kartenpreis) {

    public Vorstellungsangaben {
        titel = titel == null || titel.isBlank() ? null : titel;
    }

    /** INV-6: Eine Vorstellung hat entweder einen Film oder einen eigenen Titel mit Dauer; eine FILMVORSTELLUNG hat immer einen Film. */
    public void pruefeFilmOderTitel() {
        if (filmId != null && (titel != null || dauer != null)) {
            throw new FilmUndTitelAngegeben();
        }
        if (filmId == null && (titel == null || dauer == null || art == Veranstaltungsart.FILMVORSTELLUNG)) {
            throw new FilmOderTitelFehlt();
        }
    }
}
