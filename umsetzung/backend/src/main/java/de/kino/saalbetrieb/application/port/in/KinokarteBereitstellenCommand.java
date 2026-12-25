package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.VorstellungId;

public record KinokarteBereitstellenCommand(Kartennummer kartennummer, VorstellungId vorstellungId, String platz) {
}
