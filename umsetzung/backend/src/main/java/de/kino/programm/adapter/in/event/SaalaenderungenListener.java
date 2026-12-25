package de.kino.programm.adapter.in.event;

import de.kino.programm.application.port.in.SaalUebernehmenCommand;
import de.kino.programm.application.port.in.SaalaenderungenUebernehmen;
import de.kino.programm.application.port.in.SaalgroesseAnpassenCommand;
import de.kino.programm.application.port.in.VorstellungenWegenUmbauAbsetzenCommand;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
import de.kino.saalverwaltung.api.Reihe;
import de.kino.saalverwaltung.api.SaalEingerichtet;
import de.kino.saalverwaltung.api.SaalUmgebaut;
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Component;

/** Aus dem Saalplan zählt nur die Summe der Plätze. */
@Component
class SaalaenderungenListener implements Ereignisempfaenger {

    private final SaalaenderungenUebernehmen saalaenderungen;

    SaalaenderungenListener(SaalaenderungenUebernehmen saalaenderungen) {
        this.saalaenderungen = saalaenderungen;
    }

    @Override
    public Empfaenge empfaenge() {
        return Empfaenge.fuer("programm")
                .von(SaalEingerichtet.class, this::saalEingerichtet)
                .von(SaalUmgebaut.class, this::saalUmgebaut);
    }

    private void saalEingerichtet(SaalEingerichtet event) {
        saalaenderungen.saalUebernehmen(new SaalUebernehmenCommand(
                new SaalId(event.saalId()), event.name(), groesse(event.gueltigAb(), event.reihen())));
    }

    /** Die Reihenfolge zählt: Das Anpassen wartet auf laufende Freigaben, danach wird kein Plan mehr mit der alten Größe freigegeben. */
    private void saalUmgebaut(SaalUmgebaut event) {
        SaalId saalId = new SaalId(event.saalId());
        saalaenderungen.saalgroesseAnpassen(
                new SaalgroesseAnpassenCommand(saalId, groesse(event.gueltigAb(), event.reihen())));
        saalaenderungen.vorstellungenWegenUmbauAbsetzen(
                new VorstellungenWegenUmbauAbsetzenCommand(saalId, event.gueltigAb()));
    }

    private static Saalgroesse groesse(LocalDate gueltigAb, List<Reihe> reihen) {
        return new Saalgroesse(gueltigAb, reihen.stream().mapToLong(Reihe::anzahlPlaetze).sum());
    }
}
