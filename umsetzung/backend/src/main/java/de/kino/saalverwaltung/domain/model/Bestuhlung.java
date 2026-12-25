package de.kino.saalverwaltung.domain.model;

import java.time.LocalDate;

public record Bestuhlung(LocalDate gueltigAb, Saalplan saalplan) {
}
