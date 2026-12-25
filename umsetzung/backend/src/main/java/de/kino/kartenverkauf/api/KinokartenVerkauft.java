package de.kino.kartenverkauf.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record KinokartenVerkauft(UUID vorstellungId, String auftragsnummer, List<VerkaufteKinokarte> kinokarten, Instant verkauftAm) {
}
