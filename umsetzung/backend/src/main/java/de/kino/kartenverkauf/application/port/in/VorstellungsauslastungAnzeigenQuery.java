package de.kino.kartenverkauf.application.port.in;

import java.time.LocalDate;

/** @param ersterTag erster von sieben Kalendertagen in der Ortszeit des Kinos */
public record VorstellungsauslastungAnzeigenQuery(LocalDate ersterTag) {
}
