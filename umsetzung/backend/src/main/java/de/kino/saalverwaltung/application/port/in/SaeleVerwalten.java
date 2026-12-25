package de.kino.saalverwaltung.application.port.in;

import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;

/** Driving Port für den Akteur Kinoadmin. */
public interface SaeleVerwalten {

    SaalId saalEinrichten(SaalEinrichtenCommand command);

    void saalUmbauen(SaalUmbauenCommand command);

    List<SaalUebersicht> saeleAnzeigen(SaeleAnzeigenQuery query);
}
