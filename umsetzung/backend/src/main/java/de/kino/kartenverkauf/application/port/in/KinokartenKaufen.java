package de.kino.kartenverkauf.application.port.in;

import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import java.util.List;

/** Driving Port für Kinobesucher und Kassenmitarbeiter: ein Kaufprozess für alle. */
public interface KinokartenKaufen {

    List<VorstellungZumVerkauf> vorstellungenZumVerkaufAnzeigen(VorstellungenZumVerkaufAnzeigenQuery query);

    List<Vorstellungsauslastung> vorstellungsauslastungAnzeigen(VorstellungsauslastungAnzeigenQuery query);

    Belegungsplan belegungsplanAnzeigen(BelegungsplanAnzeigenQuery query);

    List<Sitzplatz> plaetzeVorschlagen(PlaetzeVorschlagenQuery query);

    ReservierungAnsicht sitzplaetzeReservieren(SitzplaetzeReservierenCommand command);

    Auftragsnummer kaufAbschliessen(KaufAbschliessenCommand command);

    void kaufAbbrechen(KaufAbbrechenCommand command);

    List<KinokarteAnsicht> kinokartenAnzeigen(KinokartenAnzeigenQuery query);

    void kinokartenZurueckgeben(KinokartenZurueckgebenCommand command);
}
