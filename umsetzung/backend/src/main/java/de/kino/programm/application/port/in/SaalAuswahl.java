package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.SaalId;

public record SaalAuswahl(SaalId saalId, String name, long platzanzahl) {
}
