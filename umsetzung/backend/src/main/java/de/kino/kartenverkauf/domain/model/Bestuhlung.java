package de.kino.kartenverkauf.domain.model;

import java.time.LocalDate;

public record Bestuhlung(LocalDate gueltigAb, Saalplan saalplan) {
}
