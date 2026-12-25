package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.VorstellungId;

/** Öffentlich, deshalb nur die Prozentzahl. */
public record Vorstellungsauslastung(VorstellungId vorstellungId, long auslastungProzent) {
}
