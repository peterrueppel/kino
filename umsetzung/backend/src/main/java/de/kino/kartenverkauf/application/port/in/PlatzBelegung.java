package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.PlatzStatus;
import de.kino.kartenverkauf.domain.model.Sitzplatz;

public record PlatzBelegung(Sitzplatz sitzplatz, PlatzStatus status) {
}
