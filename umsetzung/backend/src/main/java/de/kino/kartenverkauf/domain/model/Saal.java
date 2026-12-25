package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.AggregateRoot;
import java.util.ArrayList;
import java.util.List;

/** Eigene Kopie der Bestuhlungen eines Saals, Quelle für den Saalplan neuer Vorstellungen. */
public class Saal extends AggregateRoot {

    private final SaalId id;
    private final List<Bestuhlung> bestuhlungen;

    private Saal(SaalId id, List<Bestuhlung> bestuhlungen) {
        this.id = id;
        this.bestuhlungen = new ArrayList<>(bestuhlungen);
    }

    /** Command SaalUebernehmen. */
    public static Saal saalUebernehmen(SaalId id, Bestuhlung bestuhlung) {
        Saal saal = new Saal(id, List.of(bestuhlung));
        saal.registriere(new SaalUebernommen(id));
        return saal;
    }

    public static Saal rekonstituieren(SaalId id, List<Bestuhlung> bestuhlungen) {
        return new Saal(id, bestuhlungen);
    }

    /** Command BestuhlungErgaenzen. Eine Wiederholung für denselben Tag ersetzt die vorhandene. */
    public void bestuhlungErgaenzen(Bestuhlung bestuhlung) {
        bestuhlungen.removeIf(b -> b.gueltigAb().equals(bestuhlung.gueltigAb()));
        bestuhlungen.add(bestuhlung);
        registriere(new BestuhlungErgaenzt(id));
    }

    public SaalId id() {
        return id;
    }

    public List<Bestuhlung> bestuhlungen() {
        return List.copyOf(bestuhlungen);
    }
}
