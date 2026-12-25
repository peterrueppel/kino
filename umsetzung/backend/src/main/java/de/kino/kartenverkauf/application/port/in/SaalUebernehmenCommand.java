package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Bestuhlung;
import de.kino.kartenverkauf.domain.model.SaalId;

public record SaalUebernehmenCommand(SaalId saalId, Bestuhlung bestuhlung) {
}
