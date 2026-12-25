package de.kino.saalverwaltung.adapter.out.messaging;

import de.kino.saalverwaltung.application.port.out.SaalEreignisse;
import de.kino.saalverwaltung.domain.model.SaalEingerichtet;
import de.kino.saalverwaltung.domain.model.SaalUmgebaut;
import de.kino.saalverwaltung.domain.model.Saalplan;
import de.kino.shared.adapter.event.Ereigniszustellung;
import java.util.List;
import org.springframework.stereotype.Component;

/** Übersetzt die Domain Events in die Published Language. */
@Component
class SaalEreignisseAdapter implements SaalEreignisse {

    private final Ereigniszustellung zustellung;

    SaalEreignisseAdapter(Ereigniszustellung zustellung) {
        this.zustellung = zustellung;
    }

    @Override
    public void veroeffentliche(List<Object> domainEvents) {
        for (Object event : domainEvents) {
            switch (event) {
                case SaalEingerichtet e -> zustellung.veroeffentliche(new de.kino.saalverwaltung.api.SaalEingerichtet(
                        e.saalId().value(), e.name(), reihen(e.saalplan()), e.gueltigAb()));
                case SaalUmgebaut e -> zustellung.veroeffentliche(new de.kino.saalverwaltung.api.SaalUmgebaut(
                        e.saalId().value(), reihen(e.saalplan()), e.gueltigAb()));
                default -> { }
            }
        }
    }

    private static List<de.kino.saalverwaltung.api.Reihe> reihen(Saalplan saalplan) {
        return saalplan.reihen().stream()
                .map(r -> new de.kino.saalverwaltung.api.Reihe(r.bezeichnung(), r.anzahlPlaetze()))
                .toList();
    }
}
