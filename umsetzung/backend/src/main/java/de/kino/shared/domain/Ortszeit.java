package de.kino.shared.domain;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/** Tage richten sich nach der Ortszeit des Kinos. */
public final class Ortszeit {

    public static final ZoneId ZONE = ZoneId.of("Europe/Berlin");

    private Ortszeit() {
    }

    public static LocalDate tagVon(Instant zeitpunkt) {
        return zeitpunkt.atZone(ZONE).toLocalDate();
    }

    public static Instant beginnVon(LocalDate tag) {
        return tag.atStartOfDay(ZONE).toInstant();
    }
}
