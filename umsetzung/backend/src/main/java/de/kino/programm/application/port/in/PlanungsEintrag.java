package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.Absetzungsgrund;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.Werbespot;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

public record PlanungsEintrag(VorstellungId vorstellungId, Veranstaltungsart art, FilmId filmId, String titel, Altersfreigabe altersfreigabe,
        List<Werbespot> werbung, Duration eisverkauf, SaalId saalId, String saalName, Instant beginn, Instant ende,
        Geldbetrag kartenpreis, boolean zusatzvorstellung, Absetzungsgrund absetzungsgrund) {
}
