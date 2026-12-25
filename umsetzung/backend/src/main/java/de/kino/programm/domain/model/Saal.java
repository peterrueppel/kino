package de.kino.programm.domain.model;

import de.kino.shared.domain.AggregateRoot;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Eigene Sicht auf einen Saal. Für die Planung zählen nur Name und Größe. */
public class Saal extends AggregateRoot {

    private final SaalId id;
    private final String name;
    private final List<Saalgroesse> groessen;

    private Saal(SaalId id, String name, List<Saalgroesse> groessen) {
        this.id = id;
        this.name = name;
        this.groessen = new ArrayList<>(groessen);
    }

    /** Command SaalUebernehmen. */
    public static Saal saalUebernehmen(SaalId id, String name, Saalgroesse groesse) {
        Saal saal = new Saal(id, name, List.of(groesse));
        saal.registriere(new SaalUebernommen(id));
        return saal;
    }

    public static Saal rekonstituieren(SaalId id, String name, List<Saalgroesse> groessen) {
        return new Saal(id, name, groessen);
    }

    /** Command SaalgroesseAnpassen, INV-1: eine Saalgröße mit gleichem gueltigAb ersetzt die vorhandene. */
    public void saalgroesseAnpassen(Saalgroesse groesse) {
        groessen.removeIf(g -> g.gueltigAb().equals(groesse.gueltigAb()));
        groessen.add(groesse);
        groessen.sort(Comparator.comparing(Saalgroesse::gueltigAb));
        registriere(new SaalgroesseAngepasst(id));
    }

    /** INV-1: Ab dem ersten gueltigAb gilt an jedem Tag genau eine Saalgröße. Vorher ist der Saal nicht verfügbar. */
    public Optional<Saalgroesse> groesseAm(LocalDate tag) {
        return groessen.stream()
                .filter(g -> !g.gueltigAb().isAfter(tag))
                .max(Comparator.comparing(Saalgroesse::gueltigAb));
    }

    public SaalId id() {
        return id;
    }

    public String name() {
        return name;
    }

    public List<Saalgroesse> groessen() {
        return List.copyOf(groessen);
    }
}
