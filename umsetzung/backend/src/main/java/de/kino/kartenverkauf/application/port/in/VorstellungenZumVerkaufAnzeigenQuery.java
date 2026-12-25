package de.kino.kartenverkauf.application.port.in;

import java.time.LocalDate;

/** @param tag Kalendertag in der Ortszeit des Kinos */
public record VorstellungenZumVerkaufAnzeigenQuery(LocalDate tag) {
}
