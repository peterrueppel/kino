package de.kino.programm.domain.model;

import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.ValidationException;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

/** Ein Werk mit Titel, Laufzeit und Altersfreigabe, das gezeigt werden kann. */
public class Film extends AggregateRoot {

    private static final Duration HOECHSTE_LAUFZEIT = Duration.ofHours(6);
    /** Zeitfenster zwischen Werbung und Film einer Filmvorstellung. */
    public static final Duration EISVERKAUF = Duration.ofMinutes(10);

    private final FilmId id;
    private String titel;
    private Duration laufzeit;
    private Altersfreigabe altersfreigabe;
    private List<String> verleihvorgaben;
    private List<Werbespot> werbung;
    private Filmplakat filmplakat;

    private Film(FilmId id, String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<Werbespot> werbung, Filmplakat filmplakat) {
        this.id = id;
        this.titel = titel;
        this.laufzeit = laufzeit;
        this.altersfreigabe = altersfreigabe;
        this.verleihvorgaben = List.copyOf(verleihvorgaben);
        this.werbung = List.copyOf(werbung);
        this.filmplakat = filmplakat;
    }

    /** Command FilmAnlegen: prüft INV-1 und INV-2, meldet FilmAngelegt. */
    public static Film filmAnlegen(String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
        pruefeAngaben(titel, laufzeit, altersfreigabe);
        Film film = new Film(FilmId.neu(), titel, laufzeit, altersfreigabe, List.of(), List.of(), null);
        film.registriere(new FilmAngelegt(film.id, film.titel));
        return film;
    }

    /** Command FilmKorrigieren: ersetzt Titel, Laufzeit und Altersfreigabe. Alles andere bleibt. */
    public void filmKorrigieren(String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
        pruefeAngaben(titel, laufzeit, altersfreigabe);
        this.titel = titel;
        this.laufzeit = laufzeit;
        this.altersfreigabe = altersfreigabe;
        registriere(new FilmKorrigiert(id, titel));
    }

    /** Command VerleihvorgabeErfassen: ergänzt eine Vorgabe des Verleihers. */
    public void verleihvorgabeErfassen(String vorgabe) {
        if (vorgabe == null || vorgabe.isBlank()) {
            throw new ValidationException("Die Verleihvorgabe ist leer");
        }
        verleihvorgaben = Stream.concat(verleihvorgaben.stream(), Stream.of(vorgabe)).toList();
        registriere(new VerleihvorgabeErfasst(id, vorgabe));
    }

    /** Command WerbungZuordnen: ersetzt die bisherige Werbung. */
    public void werbungZuordnen(List<Werbespot> werbung) {
        this.werbung = List.copyOf(werbung);
        registriere(new WerbungZugeordnet(id));
    }

    /** Command FilmplakatZuordnen: ersetzt das bisherige Filmplakat, null entfernt es. */
    public void filmplakatZuordnen(Filmplakat filmplakat) {
        this.filmplakat = filmplakat;
        registriere(new FilmplakatZugeordnet(id));
    }

    public static Film rekonstituieren(FilmId id, String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<Werbespot> werbung, Filmplakat filmplakat) {
        return new Film(id, titel, laufzeit, altersfreigabe, verleihvorgaben, werbung, filmplakat);
    }

    private static void pruefeAngaben(String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
        pruefeLaufzeit(laufzeit);
        pruefeTitel(titel);
        if (altersfreigabe == null) {
            throw new ValidationException("Die Altersfreigabe fehlt");
        }
    }

    /** INV-1: Die Laufzeit ist positiv und höchstens 6 Stunden. */
    private static void pruefeLaufzeit(Duration laufzeit) {
        if (laufzeit == null || !laufzeit.isPositive() || laufzeit.compareTo(HOECHSTE_LAUFZEIT) > 0) {
            throw new UngueltigeLaufzeit();
        }
    }

    /** INV-2: Der Titel ist nicht leer. */
    private static void pruefeTitel(String titel) {
        if (titel == null || titel.isBlank()) {
            throw new FilmtitelFehlt();
        }
    }

    /** Werbung plus Eisverkauf plus Laufzeit. Bei allen anderen Veranstaltungsarten zählt nur die Laufzeit. */
    public Duration dauerAlsFilmvorstellung() {
        return werbung.stream()
                .map(Werbespot::dauer)
                .reduce(EISVERKAUF.plus(laufzeit), Duration::plus);
    }

    public FilmId id() {
        return id;
    }

    public String titel() {
        return titel;
    }

    public Duration laufzeit() {
        return laufzeit;
    }

    public Altersfreigabe altersfreigabe() {
        return altersfreigabe;
    }

    public List<String> verleihvorgaben() {
        return verleihvorgaben;
    }

    public List<Werbespot> werbung() {
        return werbung;
    }

    public Optional<Filmplakat> filmplakat() {
        return Optional.ofNullable(filmplakat);
    }
}
