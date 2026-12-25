package de.kino.kartenverkauf.application.port.out;

import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.EMail;
import java.time.Instant;
import java.util.List;

/** Nachrichten per E-Mail an Kinobesucher. */
public interface Kinobesucherbenachrichtigung {

    void kinokartenSenden(EMail email, Auftragsnummer auftragsnummer, List<KinokarteAnsicht> kinokarten);

    void absetzungMitteilen(EMail email, Auftragsnummer auftragsnummer, String titel, Instant beginn);
}
