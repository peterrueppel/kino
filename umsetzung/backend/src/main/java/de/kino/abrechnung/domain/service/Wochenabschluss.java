package de.kino.abrechnung.domain.service;

import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.abrechnung.domain.model.KinowocheBereitsAbgerechnet;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Bildet die Positionen einer Kinowoche und prüft, ob sie schon abgerechnet ist. */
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
                .filter(Vorstellungsabrechnung::istAuszuweisen)
                .sorted(Comparator.comparing(Vorstellungsabrechnung::beginn).thenComparing(v -> v.id().value()))
                .map(v -> new Abrechnungsposition(v.id(), v.titel(), v.beginn(), v.verkaufteKinokarten(), v.einnahmen()))
                .toList();
    }
}
