package de.kino.programm.domain.model;

import java.time.Duration;
import java.time.Instant;

/** Ein Saal ist von beginn bis 20 Minuten nach ende belegt (Reinigungspause). */
public record Belegung(SaalId saalId, Instant beginn, Instant ende) {

    private static final Duration REINIGUNGSPAUSE = Duration.ofMinutes(20);

    public boolean ueberschneidet(Belegung andere) {
        return saalId.equals(andere.saalId)
                && beginn.isBefore(andere.ende.plus(REINIGUNGSPAUSE))
                && andere.beginn.isBefore(ende.plus(REINIGUNGSPAUSE));
    }
}
