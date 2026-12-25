package de.kino.programm.application.service;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmAuswahl;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import java.text.Collator;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WochenplanErstellenService implements WochenplanErstellen {

    private final FilmRepository filme;
    private final ProgrammEreignisse ereignisse;

    public WochenplanErstellenService(FilmRepository filme, ProgrammEreignisse ereignisse) {
        this.filme = filme;
        this.ereignisse = ereignisse;
    }

    @Override
    @Transactional
    public FilmId filmAnlegen(FilmAnlegenCommand command) {
        Film film = Film.filmAnlegen(command.titel(), command.laufzeit(), command.altersfreigabe());
        filme.speichere(film);
        ereignisse.veroeffentliche(film.entnehmeEvents());
        return film.id();
    }

    @Override
    @Transactional(readOnly = true)
    public List<FilmAuswahl> filmeZurPlanungAnzeigen(FilmeZurPlanungAnzeigenQuery query) {
        return filme.findeAlle().stream()
                .map(filme::finde)
                .flatMap(Optional::stream)
                .sorted(nachTitel())
                .map(WochenplanErstellenService::zuFilmAuswahl)
                .toList();
    }

    /** Deutsche Sortierung, Wort für Wort („Der Pate“ vor „Derby“). Bei gleichem Titel entscheidet die FilmId, damit die Reihenfolge immer dieselbe ist. */
    private static Comparator<Film> nachTitel() {
        return Comparator.comparing(WochenplanErstellenService::woerter, wortFuerWort())
                .thenComparing(film -> film.id().value());
    }

    private static String[] woerter(Film film) {
        return film.titel().strip().split("\\s+");
    }

    /** Erst zählen in allen Wörtern nur die Buchstaben, Schreibweise und Akzente entscheiden nur bei Gleichstand. */
    private static Comparator<String[]> wortFuerWort() {
        Collator buchstaben = Collator.getInstance(Locale.GERMAN);
        buchstaben.setStrength(Collator.PRIMARY);
        Collator genau = Collator.getInstance(Locale.GERMAN);
        Comparator<String[]> nachBuchstaben = (a, b) -> Arrays.compare(a, b, buchstaben);
        return nachBuchstaben.thenComparing((a, b) -> Arrays.compare(a, b, genau));
    }

    private static FilmAuswahl zuFilmAuswahl(Film film) {
        return new FilmAuswahl(film.id(), film.titel(), film.laufzeit(), film.altersfreigabe(),
                film.verleihvorgaben(), film.werbung(), film.dauerAlsFilmvorstellung());
    }
}
