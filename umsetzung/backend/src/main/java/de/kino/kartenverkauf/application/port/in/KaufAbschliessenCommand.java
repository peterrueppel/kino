package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.EMail;
import de.kino.kartenverkauf.domain.model.ReservierungId;
import de.kino.kartenverkauf.domain.model.Vertriebsweg;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.kartenverkauf.domain.model.Zahlungsart;

public record KaufAbschliessenCommand(VorstellungId vorstellungId, ReservierungId reservierungId, Vertriebsweg vertriebsweg,
        Zahlungsart zahlungsart, EMail email) {
}
