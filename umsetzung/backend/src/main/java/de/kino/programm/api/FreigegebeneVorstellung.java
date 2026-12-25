package de.kino.programm.api;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record FreigegebeneVorstellung(UUID vorstellungId, String art, String titel, String altersfreigabe, UUID saalId, String saalName,
        long platzanzahl, Instant beginn, Instant ende, List<Werbespot> werbung, Duration eisverkauf, BigDecimal kartenpreis,
        String waehrung) {
}
