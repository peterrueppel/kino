package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.WochenplanId;
import java.time.Duration;
import java.time.Instant;

public record ZusatzvorstellungPlanenCommand(WochenplanId wochenplanId, Veranstaltungsart art, SaalId saalId, Instant beginn, FilmId filmId, String titel, Duration dauer, Geldbetrag kartenpreis) {
}
