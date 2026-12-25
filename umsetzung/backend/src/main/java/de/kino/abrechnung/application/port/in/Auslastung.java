package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import java.math.BigDecimal;
import java.time.Instant;

public record Auslastung(VorstellungId vorstellungId, String titel, Instant beginn, long platzanzahl, long verkaufteKinokarten,
        Geldbetrag einnahmen, BigDecimal auslastungProzent, boolean abgesetzt) {
}
