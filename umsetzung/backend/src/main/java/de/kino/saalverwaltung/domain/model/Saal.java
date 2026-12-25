package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.ValidationException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Raum des Kinos mit einem Namen und einer Bestuhlung, die sich ändern kann. */
public class Saal extends AggregateRoot {

    private final SaalId id;
    private final String name;
    private final List<Bestuhlung> bestuhlungen;

    private Saal(SaalId id, String name, List<Bestuhlung> bestuhlungen) {
        this.id = id;
        this.name = name;
        this.bestuhlungen = new ArrayList<>(bestuhlungen);
        this.bestuhlungen.sort(Comparator.comparing(Bestuhlung::gueltigAb));
    }

    /** Command SaalEinrichten: INV-1 gilt von selbst, es gibt genau eine Bestuhlung. */
    public static Saal saalEinrichten(String name, Saalplan saalplan, LocalDate gueltigAb) {
        if (name == null || name.isBlank()) {
            throw new ValidationException("Der Name des Saals fehlt");
        }
        Saal saal = new Saal(SaalId.neu(), name, List.of(new Bestuhlung(gueltigAb, saalplan)));
        saal.registriere(new SaalEingerichtet(saal.id, name, saalplan, gueltigAb));
        return saal;
    }

    public static Saal rekonstituieren(SaalId id, String name, List<Bestuhlung> bestuhlungen) {
        return new Saal(id, name, bestuhlungen);
    }

    /** Command SaalUmbauen: neue Bestuhlung ab einem Tag. Der Rückbau ist ein weiterer Umbau. */
    public void saalUmbauen(Saalplan saalplan, LocalDate gueltigAb) {
        pruefeEineBestuhlungJeTag(gueltigAb);
        bestuhlungen.add(new Bestuhlung(gueltigAb, saalplan));
        bestuhlungen.sort(Comparator.comparing(Bestuhlung::gueltigAb));
        registriere(new SaalUmgebaut(id, saalplan, gueltigAb));
    }

    /** INV-1: An jedem Tag ab der Einrichtung gilt genau eine Bestuhlung (kein gueltigAb kommt doppelt vor). */
    private void pruefeEineBestuhlungJeTag(LocalDate gueltigAb) {
        if (bestuhlungen.stream().anyMatch(b -> b.gueltigAb().equals(gueltigAb))) {
            throw new UmbauAmSelbenTagVorhanden();
        }
    }

    public SaalId id() {
        return id;
    }

    public String name() {
        return name;
    }

    /** Aufsteigend nach gueltigAb. */
    public List<Bestuhlung> bestuhlungen() {
        return List.copyOf(bestuhlungen);
    }
}
