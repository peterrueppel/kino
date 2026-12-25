package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Altersfreigabe;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.SaalId;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;

public record VorstellungUebernehmenCommand(VorstellungId vorstellungId, String titel, Instant beginn, SaalId saalId,
        Geldbetrag kartenpreis, String saalName, Altersfreigabe altersfreigabe) {
}
