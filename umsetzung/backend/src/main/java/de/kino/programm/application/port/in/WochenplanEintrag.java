package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.VorstellungId;
import java.time.Instant;

public record WochenplanEintrag(VorstellungId vorstellungId, Veranstaltungsart art, FilmId filmId, String titel, Altersfreigabe altersfreigabe, String saalName,
        Instant beginn, Instant ende, Geldbetrag kartenpreis, Filmplakat filmplakat) {
}
