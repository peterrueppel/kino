package de.kino.kartenverkauf.application.port.out;

import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Geldbetrag;

/** Externes Bezahlsystem für unbare Zahlungen. */
public interface Bezahlsystem {

    /** false, wenn die Zahlung abgelehnt wurde. */
    boolean bezahlen(Geldbetrag betrag);

    void erstatten(Auftragsnummer auftragsnummer, Geldbetrag betrag);
}
