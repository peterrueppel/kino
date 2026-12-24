package de.kino.programm.adapter.in.web;

import de.kino.programm.domain.model.Altersfreigabe;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;

/** Nur die Pflichtfelder des Vertrags werden hier geprüft, die Regeln prüft die Domäne. */
public record FilmAnlegenRequest(
        @NotNull String titel,
        @NotNull Duration laufzeit,
        @NotNull Altersfreigabe altersfreigabe) {
}
