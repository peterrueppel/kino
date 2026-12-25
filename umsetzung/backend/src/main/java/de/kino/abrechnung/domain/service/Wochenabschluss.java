package de.kino.abrechnung.domain.service;

import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.KinowocheBereitsAbgerechnet;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Bildet die Positionen einer Wochenabrechnung und prüft, ob die Kinowoche schon abgerechnet ist. */
public class Wochenabschluss {

    /** INV-1 der Wochenabrechnung: Eine Kinowoche wird nur einmal abgerechnet. */
    public void pruefeNichtAbgerechnet(Optional<WochenabrechnungId> vorhandene) {
        if (vorhandene.isPresent()) {
            throw new KinowocheBereitsAbgerechnet();
        }
    }

    /** Eine Position je Vorstellung, nach Beginn sortiert. */
    public List<Abrechnungsposition> positionen(List<Vorstellungsabrechnung> abrechnungen) {
        return abrechnungen.stream()
                .sorted(Comparator.comparing(Vorstellungsabrechnung::beginn).thenComparing(v -> v.id().value()))
                .map(v -> new Abrechnungsposition(v.id(), v.titel(), v.beginn(), v.verkaufteKinokarten(), v.einnahmen()))
                .toList();
    }

    /**
     * INV-3 der Wochenabrechnung: Was sich seit den bisherigen Wochenabrechnungen geändert hat, in der Regel Rückgaben.
     * Der Abzug zählt danach selbst zu den bisherigen, deshalb kommt er nur einmal vor.
     */
    public Optional<Abrechnungsposition> aenderungSeit(List<Wochenabrechnung> bisherige, Vorstellungsabrechnung stand) {
        long kinokarten = stand.verkaufteKinokarten();
        Geldbetrag einnahmen = stand.einnahmen();
        for (Wochenabrechnung abrechnung : bisherige) {
            for (Abrechnungsposition position : abrechnung.positionenZu(stand.id())) {
                kinokarten -= position.verkaufteKinokarten();
                einnahmen = einnahmen.minus(position.einnahmen());
            }
        }
        return kinokarten == 0 && einnahmen.betrag().signum() == 0
                ? Optional.empty()
                : Optional.of(new Abrechnungsposition(stand.id(), stand.titel(), stand.beginn(), kinokarten, einnahmen));
    }
}
