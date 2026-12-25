package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.ValidationException;
import java.time.Instant;

/** Minutengenauer Abschnitt im Tagesablauf eines Saals. */
public record Ablaufpunkt(VorstellungId vorstellungId, AblaufpunktArt art, String bezeichnung, Instant beginn,
        Instant ende, boolean sonderveranstaltung) {

    public Ablaufpunkt {
        if (!ende.isAfter(beginn)) {
            throw new ValidationException("Ein Ablaufpunkt endet nach seinem Beginn");
        }
    }
}
