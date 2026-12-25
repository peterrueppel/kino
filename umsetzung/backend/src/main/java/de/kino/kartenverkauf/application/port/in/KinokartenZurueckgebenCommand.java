package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Kartennummer;
import de.kino.kartenverkauf.domain.model.Vertriebsweg;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.util.List;

public record KinokartenZurueckgebenCommand(VorstellungId vorstellungId, Auftragsnummer auftragsnummer, List<Kartennummer> kartennummern,
        Vertriebsweg vertriebsweg) {
}
