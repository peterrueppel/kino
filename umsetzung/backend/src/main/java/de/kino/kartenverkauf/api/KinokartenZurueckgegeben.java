package de.kino.kartenverkauf.api;

import java.util.List;
import java.util.UUID;

public record KinokartenZurueckgegeben(UUID vorstellungId, String auftragsnummer, List<VerkaufteKinokarte> kinokarten) {
}
