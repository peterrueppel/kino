package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;

public record SaalUebernehmenCommand(SaalId saalId, String name, Saalgroesse groesse) {
}
