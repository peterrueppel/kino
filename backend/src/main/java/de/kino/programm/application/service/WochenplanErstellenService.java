package de.kino.programm.application.service;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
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
}
