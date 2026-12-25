package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Altersfreigabe;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.time.Instant;

/** @param altersfreigabe fehlt bei Veranstaltungen ohne Film */
public record VorstellungZumVerkauf(VorstellungId vorstellungId, String titel, Instant beginn, String saalName,
        Altersfreigabe altersfreigabe, Geldbetrag kartenpreis, boolean buchbar, long auslastungProzent) {
}
