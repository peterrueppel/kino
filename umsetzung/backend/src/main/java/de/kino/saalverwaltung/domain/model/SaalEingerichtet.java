package de.kino.saalverwaltung.domain.model;

import java.time.LocalDate;

public record SaalEingerichtet(SaalId saalId, String name, Saalplan saalplan, LocalDate gueltigAb) {
}
