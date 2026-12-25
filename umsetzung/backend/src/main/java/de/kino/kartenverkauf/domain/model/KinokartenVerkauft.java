package de.kino.kartenverkauf.domain.model;

import java.time.Instant;
import java.util.List;

public record KinokartenVerkauft(VorstellungId vorstellungId, Auftragsnummer auftragsnummer, List<VerkaufteKinokarte> kinokarten,
        Instant verkauftAm) {
}
