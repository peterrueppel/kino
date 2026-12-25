package de.kino.acceptance.programm;

import de.kino.acceptance.Ablauf;
import de.kino.programm.application.port.in.SaalaenderungenUebernehmen;
import de.kino.programm.application.port.in.WochenplanAnsehen;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.service.InMemoryFilmRepository;
import de.kino.programm.application.service.InMemorySaalRepository;
import de.kino.programm.application.service.InMemoryWochenplanRepository;
import de.kino.programm.application.service.SaalaenderungenUebernehmenService;
import de.kino.programm.application.service.WochenplanAnsehenService;
import de.kino.programm.application.service.WochenplanErstellenService;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.Saal;
import java.util.ArrayList;
import java.util.List;

/** Zustand eines Szenarios im Kontext Programm: Anwendungsfälle über In-Memory-Fakes und die gemeldeten Events. */
public class ProgrammWelt {

    final Ablauf ablauf;
    final InMemoryFilmRepository filme = new InMemoryFilmRepository();
    final InMemorySaalRepository saele = new InMemorySaalRepository();
    final InMemoryWochenplanRepository wochenplaene = new InMemoryWochenplanRepository();
    final List<Object> gemeldet = new ArrayList<>();
    final WochenplanErstellen wochenplanErstellen;
    final WochenplanAnsehen wochenplanAnsehen;
    final SaalaenderungenUebernehmen saalaenderungen;

    public ProgrammWelt(Ablauf ablauf) {
        this.ablauf = ablauf;
        wochenplanErstellen = new WochenplanErstellenService(filme, saele, wochenplaene, plan -> { }, gemeldet::addAll,
                ablauf.uhr);
        wochenplanAnsehen = new WochenplanAnsehenService(wochenplaene, saele, ablauf.uhr);
        saalaenderungen = new SaalaenderungenUebernehmenService(saele, wochenplaene, gemeldet::addAll, ablauf.uhr);
    }

    Film film(String titel) {
        return filme.findeAlle().stream().map(id -> filme.finde(id).orElseThrow())
                .filter(film -> film.titel().equals(titel)).findFirst().orElseThrow();
    }

    Saal saal(String name) {
        return saele.alle().stream().filter(saal -> saal.name().equals(name)).findFirst().orElseThrow();
    }
}
