package de.kino.saalbetrieb.domain.model;

import java.time.Duration;
import java.time.Instant;

/** Zeitraum, in dem die Kinokarten einer Vorstellung kontrolliert werden. Beginn und Ende gehören dazu. */
public record Einlass(VorstellungId vorstellungId, String titel, String saalName, Instant vorstellungsbeginn,
        Instant beginn, Instant ende) {

    /** Genau dann endet die Rückgabefrist im Kartenverkauf. Niemand gibt eine schon entwertete Kinokarte zurück. */
    private static final Duration VOR_DER_VORSTELLUNG = Duration.ofHours(1);
    private static final Duration NACH_BEGINN_DER_VERANSTALTUNG = Duration.ofMinutes(30);

    static Einlass fuer(Ablaufpunkt veranstaltung, String saalName, Instant vorstellungsbeginn) {
        return new Einlass(veranstaltung.vorstellungId(), veranstaltung.bezeichnung(), saalName, vorstellungsbeginn,
                vorstellungsbeginn.minus(VOR_DER_VORSTELLUNG),
                veranstaltung.beginn().plus(NACH_BEGINN_DER_VERANSTALTUNG));
    }

    public boolean istOffen(Instant jetzt) {
        return !jetzt.isBefore(beginn) && !istZuEnde(jetzt);
    }

    public boolean istZuEnde(Instant jetzt) {
        return jetzt.isAfter(ende);
    }
}
