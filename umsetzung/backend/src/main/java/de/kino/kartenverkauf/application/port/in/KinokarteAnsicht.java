package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Kartennummer;
import de.kino.kartenverkauf.domain.model.Kartenstatus;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;

public record KinokarteAnsicht(Kartennummer kartennummer, VorstellungId vorstellungId, String titel, Instant beginn, Sitzplatz sitzplatz,
        Kartenstatus status) {
}
