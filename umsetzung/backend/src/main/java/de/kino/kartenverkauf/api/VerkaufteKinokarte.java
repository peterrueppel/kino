package de.kino.kartenverkauf.api;

import java.math.BigDecimal;

public record VerkaufteKinokarte(String kartennummer, String reihe, long nummer, BigDecimal preis, String waehrung) {
}
