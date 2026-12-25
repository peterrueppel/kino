package de.kino.saalverwaltung.domain.model;

import java.time.LocalDate;

public record SaalUmgebaut(SaalId saalId, Saalplan saalplan, LocalDate gueltigAb) {
}
