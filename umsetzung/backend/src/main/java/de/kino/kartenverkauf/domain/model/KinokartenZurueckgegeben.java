package de.kino.kartenverkauf.domain.model;

import java.util.List;

public record KinokartenZurueckgegeben(VorstellungId vorstellungId, Auftragsnummer auftragsnummer, List<VerkaufteKinokarte> kinokarten) {
}
