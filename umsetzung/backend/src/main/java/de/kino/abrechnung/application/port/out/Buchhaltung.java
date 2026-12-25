package de.kino.abrechnung.application.port.out;

import de.kino.abrechnung.domain.model.Abrechnungsposition;
import java.time.LocalDate;
import java.util.List;

/** Externe Buchhaltungssoftware (SAP). */
public interface Buchhaltung {

    void einnahmenVerbuchen(LocalDate ersterTag, List<Abrechnungsposition> positionen);
}
