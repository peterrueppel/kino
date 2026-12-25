package de.kino.programm.domain.model;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** Vorstellung eines freigegebenen Wochenplans, wie andere Kontexte sie erhalten. */
public record FreigegebeneVorstellung(VorstellungId vorstellungId, Veranstaltungsart art, String titel,
        Altersfreigabe altersfreigabe, SaalId saalId, String saalName, long platzanzahl, Instant beginn, Instant ende,
        List<Werbespot> werbung, Duration eisverkauf, Geldbetrag kartenpreis) {
}
