package de.kino.saalverwaltung.application.port.in;

import de.kino.saalverwaltung.domain.model.Saalplan;
import java.time.LocalDate;

public record SaalEinrichtenCommand(String name, Saalplan saalplan, LocalDate gueltigAb) {
}
