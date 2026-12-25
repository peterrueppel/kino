package de.kino.saalverwaltung.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record SaalEingerichtet(UUID saalId, String name, List<Reihe> reihen, LocalDate gueltigAb) {
}
