package de.kino.programm.adapter.out.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.Duration;

@Embeddable
class WerbespotEmbeddable {

    @Column(nullable = false, length = 1_000_000)
    private String titel;

    @Column(nullable = false)
    private Duration dauer;

    protected WerbespotEmbeddable() {
    }

    WerbespotEmbeddable(String titel, Duration dauer) {
        this.titel = titel;
        this.dauer = dauer;
    }

    String titel() {
        return titel;
    }

    Duration dauer() {
        return dauer;
    }
}
