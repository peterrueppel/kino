package de.kino.programm.adapter.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Werbespot;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(FilmPersistenceAdapter.class)
class FilmPersistenceAdapterTest {

    @Autowired
    private FilmPersistenceAdapter adapter;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void gespeicherterFilmWirdGleichGeladen() {
        Film film = Film.rekonstituieren(FilmId.neu(), "Pulp Fiction", Duration.ofMinutes(154),
                Altersfreigabe.FSK16, List.of("erste Vorgabe", "zweite Vorgabe"),
                List.of(new Werbespot("Spot A", Duration.ofMinutes(10)),
                        new Werbespot("Spot B", Duration.ofMinutes(6))),
                new Filmplakat("https://filmplakate.example/pulp-fiction.jpg"));

        adapter.speichere(film);
        entityManager.flush();
        entityManager.clear();

        assertThat(adapter.finde(film.id())).hasValueSatisfying(
                geladen -> assertThat(geladen).usingRecursiveComparison().isEqualTo(film));
    }

    @Test
    void unbekannterFilmWirdNichtGefunden() {
        assertThat(adapter.finde(FilmId.neu())).isEmpty();
    }

    @Test
    void findeAlleLiefertJedenFilmGenauEinmal() {
        Film pulpFiction = Film.rekonstituieren(FilmId.neu(), "Pulp Fiction", Duration.ofMinutes(154),
                Altersfreigabe.FSK16, List.of("erste Vorgabe", "zweite Vorgabe"),
                List.of(new Werbespot("Spot A", Duration.ofMinutes(10)),
                        new Werbespot("Spot B", Duration.ofMinutes(6))), null);
        Film casablanca = Film.filmAnlegen("Casablanca", Duration.ofMinutes(102), Altersfreigabe.FSK6);
        adapter.speichere(pulpFiction);
        adapter.speichere(casablanca);
        entityManager.flush();
        entityManager.clear();

        assertThat(adapter.findeAlle()).containsExactlyInAnyOrder(pulpFiction.id(), casablanca.id());
    }

    @Test
    void findeAlleIstOhneFilmeLeer() {
        assertThat(adapter.findeAlle()).isEmpty();
    }
}
