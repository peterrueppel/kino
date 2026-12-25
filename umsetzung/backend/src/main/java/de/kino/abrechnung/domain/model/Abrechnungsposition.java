package de.kino.abrechnung.domain.model;

import java.time.Instant;

/** Zahlen einer Vorstellung in einer Wochenabrechnung. Zieht sie spätere Rückgaben ab, sind sie negativ. */
public record Abrechnungsposition(VorstellungId vorstellungId, String titel, Instant beginn, long verkaufteKinokarten,
        Geldbetrag einnahmen) {
}
