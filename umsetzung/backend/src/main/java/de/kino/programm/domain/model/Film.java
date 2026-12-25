package de.kino.programm.domain.model;

import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.ValidationException;
import java.time.Duration;
import java.util.List;

/** Ein Werk mit Titel, Laufzeit und Altersfreigabe, das gezeigt werden kann. */
public class Film extends AggregateRoot {

    private static final Duration HOECHSTE_LAUFZEIT = Duration.ofHours(6);
    private static final Duration EISVERKAUF = Duration.ofMinutes(10);

    private final FilmId id;
    private final String titel;
    private final Duration laufzeit;
    private final Altersfreigabe altersfreigabe;
    private final List<String> verleihvorgaben;
    private final List<Werbespot> werbung;

    private Film(FilmId id, String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<Werbespot> werbung) {
        this.id = id;
        this.titel = titel;
        this.laufzeit = laufzeit;
        this.altersfreigabe = altersfreigabe;
        this.verleihvorgaben = List.copyOf(verleihvorgaben);
        this.werbung = List.copyOf(werbung);
    }

    /** Command FilmAnlegen: prüft INV-1 und INV-2, meldet FilmAngelegt. */
    public static Film filmAnlegen(String titel, Duration laufzeit, Altersfreigabe altersfreigabe) {
        pruefeLaufzeit(laufzeit);
        pruefeTitel(titel);
        if (altersfreigabe == null) {
            throw new ValidationException("Die Altersfreigabe fehlt");
        }
        Film film = new Film(FilmId.neu(), titel, laufzeit, altersfreigabe, List.of(), List.of());
        film.registriere(new FilmAngelegt(film.id, film.titel));
        return film;
    }

    public static Film rekonstituieren(FilmId id, String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<Werbespot> werbung) {
        return new Film(id, titel, laufzeit, altersfreigabe, verleihvorgaben, werbung);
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
}
