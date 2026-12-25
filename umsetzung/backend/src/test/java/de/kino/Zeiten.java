package de.kino;

import de.kino.shared.domain.Ortszeit;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/** Tage und Zeiten der Szenarien, in der Ortszeit des Kinos. */
public final class Zeiten {

    private Zeiten() {
    }

    public static LocalDate tag(String text) {
        return LocalDate.parse(text, DateTimeFormatter.ofPattern("dd.MM.yyyy"));
    }

    public static Instant zeit(String text) {
        return LocalDateTime.parse(text, DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm"))
                .atZone(Ortszeit.ZONE).toInstant();
    }
}
