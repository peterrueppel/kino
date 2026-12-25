package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import java.util.List;

public record SitzplaetzeReservierenCommand(VorstellungId vorstellungId, List<Sitzplatz> sitzplaetze) {
}
