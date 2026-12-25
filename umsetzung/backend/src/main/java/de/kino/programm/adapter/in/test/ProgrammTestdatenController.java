package de.kino.programm.adapter.in.test;

import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.Werbespot;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Nur für Systemtests: legt einen Film samt Verleihvorgaben und Werbung an, solange VerleihvorgabeErfassen und
 * WerbungZuordnen nicht umgesetzt sind. Existiert ausschließlich im Profil {@code e2e}.
 */
@RestController
@Profile("e2e")
public class ProgrammTestdatenController {

    private final FilmRepository filme;

    public ProgrammTestdatenController(FilmRepository filme) {
        this.filme = filme;
    }

    @PostMapping("/test/programm/film")
    @ResponseStatus(HttpStatus.CREATED)
    public AngelegterFilm filmAnlegen(@RequestBody FilmTestdaten testdaten) {
        // filmAnlegen prüft INV-1 und INV-2, damit auch Testdaten gültige Filme sind
        Film film = Film.filmAnlegen(testdaten.titel(), testdaten.laufzeit(), testdaten.altersfreigabe());
        filme.speichere(Film.rekonstituieren(film.id(), film.titel(), film.laufzeit(), film.altersfreigabe(),
                testdaten.verleihvorgaben(), testdaten.werbung()));
        return new AngelegterFilm(film.id().value());
    }

    public record FilmTestdaten(String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<Werbespot> werbung) {

        public FilmTestdaten {
            verleihvorgaben = verleihvorgaben == null ? List.of() : verleihvorgaben;
            werbung = werbung == null ? List.of() : werbung;
        }
    }

    public record AngelegterFilm(UUID id) {
    }
}
