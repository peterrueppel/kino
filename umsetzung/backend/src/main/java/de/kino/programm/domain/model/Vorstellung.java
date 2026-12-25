package de.kino.programm.domain.model;

import de.kino.shared.domain.Ortszeit;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Entity im Wochenplan. Titel, Altersfreigabe, Filmplakat, Werbung, Eisverkauf und Ende werden beim Planen festgehalten.
 * Unveränderlich: Der Wochenplan ersetzt sie durch einen neuen Stand. Fehlende Angaben sind null.
 */
public record Vorstellung(VorstellungId id, Veranstaltungsart art, FilmId filmId, String titel,
        Altersfreigabe altersfreigabe, List<Werbespot> werbung, Duration eisverkauf, SaalId saalId,
        Saalgroesse saalgroesse, Instant beginn, Instant ende, Geldbetrag kartenpreis, boolean zusatzvorstellung,
        Absetzungsgrund absetzungsgrund, Filmplakat filmplakat) {

    public Vorstellung {
        werbung = List.copyOf(werbung);
    }

    public LocalDate tag() {
        return Ortszeit.tagVon(beginn);
    }

    public boolean istAbgesetzt() {
        return absetzungsgrund != null;
    }

    public Belegung belegung() {
        return new Belegung(saalId, beginn, ende);
    }

    Vorstellung veroeffentlichtMit(Saalgroesse groesse) {
        return new Vorstellung(id, art, filmId, titel, altersfreigabe, werbung, eisverkauf, saalId, groesse, beginn,
                ende, kartenpreis, zusatzvorstellung, absetzungsgrund, filmplakat);
    }

    Vorstellung alsZusatzvorstellung() {
        return new Vorstellung(id, art, filmId, titel, altersfreigabe, werbung, eisverkauf, saalId, saalgroesse, beginn,
                ende, kartenpreis, true, absetzungsgrund, filmplakat);
    }

    Vorstellung abgesetztWegen(Absetzungsgrund grund) {
        return new Vorstellung(id, art, filmId, titel, altersfreigabe, werbung, eisverkauf, saalId, saalgroesse, beginn,
                ende, kartenpreis, zusatzvorstellung, grund, filmplakat);
    }
}
