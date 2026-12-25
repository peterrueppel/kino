package de.kino.programm.adapter.in.web;

import java.time.Duration;

/** Schema Werbespot des API-Vertrags. */
public record Werbespot(String titel, Duration dauer) {

    static Werbespot von(de.kino.programm.domain.model.Werbespot werbespot) {
        return new Werbespot(werbespot.titel(), werbespot.dauer());
    }
}
