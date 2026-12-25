package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;

public record VerkaufVerbuchenCommand(VorstellungId vorstellungId, String auftragsnummer, long anzahlKinokarten, Geldbetrag betrag) {
}
