package de.kino.kartenverkauf.domain.model;

import java.util.List;

/** Reihen von vorne nach hinten. */
public record Saalplan(List<Reihe> reihen) {

    public Saalplan {
        reihen = List.copyOf(reihen);
    }

    public List<Sitzplatz> sitzplaetze() {
        return reihen.stream().flatMap(reihe -> reihe.sitzplaetze().stream()).toList();
    }
}
