package de.kino.programm.domain.service;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmUnbekannt;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalAmTagNichtVerfuegbar;
import de.kino.programm.domain.model.SaalUnbekannt;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.Vorstellung;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.Vorstellungsangaben;
import de.kino.programm.domain.model.Werbespot;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.shared.domain.Ortszeit;
import java.time.Duration;
import java.util.List;
import java.util.Optional;

/** Bestimmt aus Art, Film und Saal, was eine Vorstellung festhält. Alle übrigen Regeln prüft der Wochenplan. */
public class Vorstellungsplanung {

    /** INV-11: Werbung und Eisverkauf gibt es nur bei FILMVORSTELLUNG, jede andere Vorstellung mit Film endet nach der Laufzeit. */
    public Vorstellung bestimme(Vorstellungsangaben angaben, Optional<Film> gesuchterFilm, Optional<Saal> gesuchterSaal) {
        angaben.pruefeFilmOderTitel();
        Film film = angaben.filmId() == null ? null : gesuchterFilm.orElseThrow(FilmUnbekannt::new);
        Saal saal = gesuchterSaal.orElseThrow(SaalUnbekannt::new);
        if (saal.groesseAm(Ortszeit.tagVon(angaben.beginn())).isEmpty()) {
            throw new SaalAmTagNichtVerfuegbar();
        }

        boolean filmvorstellung = angaben.art() == Veranstaltungsart.FILMVORSTELLUNG;
        String titel = film == null ? angaben.titel() : film.titel();
        Altersfreigabe altersfreigabe = film == null ? null : film.altersfreigabe();
        List<Werbespot> werbung = filmvorstellung ? film.werbung() : List.of();
        Duration dauer;
        if (film == null) {
            dauer = angaben.dauer();
        } else {
            dauer = filmvorstellung ? film.dauerAlsFilmvorstellung() : film.laufzeit();
        }
        Wochenplan.pruefeDauer(dauer);
        return new Vorstellung(VorstellungId.neu(), angaben.art(), angaben.filmId(), titel, altersfreigabe, werbung,
                filmvorstellung ? Film.EISVERKAUF : null, angaben.saalId(), null, angaben.beginn(),
                angaben.beginn().plus(dauer), angaben.kartenpreis(), false, null,
                film == null ? null : film.filmplakat().orElse(null));
    }
}
