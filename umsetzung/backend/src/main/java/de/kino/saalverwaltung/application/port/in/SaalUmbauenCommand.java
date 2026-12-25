package de.kino.saalverwaltung.application.port.in;

import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.Saalplan;
import java.time.LocalDate;

public record SaalUmbauenCommand(SaalId saalId, Saalplan saalplan, LocalDate gueltigAb) {
}
