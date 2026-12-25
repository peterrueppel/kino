package de.kino.abrechnung.domain.model;

import java.time.Instant;

public record Abrechnungsposition(VorstellungId vorstellungId, String titel, Instant beginn, long verkaufteKinokarten,
        Geldbetrag einnahmen) {
}
