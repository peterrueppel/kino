package de.kino.saalverwaltung.application.port.in;

import de.kino.saalverwaltung.domain.model.Bestuhlung;
import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;

public record SaalUebersicht(SaalId saalId, String name, List<Bestuhlung> bestuhlungen) {
}
