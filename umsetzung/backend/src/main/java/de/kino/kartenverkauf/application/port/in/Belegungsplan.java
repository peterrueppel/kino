package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;
import java.util.List;

public record Belegungsplan(VorstellungId vorstellungId, String titel, Instant beginn, boolean buchbar, Geldbetrag kartenpreis,
        List<PlatzBelegung> plaetze) {
}
