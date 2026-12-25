package de.kino.kartenverkauf.domain.model;

import java.util.List;
import java.util.stream.LongStream;

public record Reihe(String bezeichnung, long anzahlPlaetze) {

    /** Die Plätze einer Reihe sind ab 1 durchgezählt. */
    public List<Sitzplatz> sitzplaetze() {
        return LongStream.rangeClosed(1, anzahlPlaetze).mapToObj(nummer -> new Sitzplatz(bezeichnung, nummer)).toList();
    }
}
