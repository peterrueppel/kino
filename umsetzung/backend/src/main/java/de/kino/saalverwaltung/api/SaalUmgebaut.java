package de.kino.saalverwaltung.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record SaalUmgebaut(UUID saalId, List<Reihe> reihen, LocalDate gueltigAb) {
}
