package de.kino.abrechnung.domain.model;

import java.util.List;

public record RueckgabeVerbucht(VorstellungId vorstellungId, List<String> kartennummern) {
}
