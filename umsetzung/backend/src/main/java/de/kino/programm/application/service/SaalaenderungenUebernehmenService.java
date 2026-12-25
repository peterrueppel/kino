package de.kino.programm.application.service;

import de.kino.programm.application.port.in.SaalUebernehmenCommand;
import de.kino.programm.application.port.in.SaalaenderungenUebernehmen;
import de.kino.programm.application.port.in.SaalgroesseAnpassenCommand;
import de.kino.programm.application.port.in.VorstellungenWegenUmbauAbsetzenCommand;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.application.port.out.WochenplanRepository;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.shared.application.AggregatNichtGefunden;
import java.time.Clock;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Läuft nach dem Commit der Saalverwaltung, deshalb je Aufruf in einer eigenen Transaktion. */
@Service
public class SaalaenderungenUebernehmenService implements SaalaenderungenUebernehmen {

    private final SaalRepository saele;
    private final WochenplanRepository wochenplaene;
    private final ProgrammEreignisse ereignisse;
    private final Clock uhr;

    public SaalaenderungenUebernehmenService(SaalRepository saele, WochenplanRepository wochenplaene,
            ProgrammEreignisse ereignisse, Clock uhr) {
        this.saele = saele;
        this.wochenplaene = wochenplaene;
        this.ereignisse = ereignisse;
        this.uhr = uhr;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saalUebernehmen(SaalUebernehmenCommand command) {
        speichere(Saal.saalUebernehmen(command.saalId(), command.name(), command.groesse()));
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saalgroesseAnpassen(SaalgroesseAnpassenCommand command) {
        Saal saal = saele.finde(command.saalId())
                .orElseThrow(() -> new AggregatNichtGefunden("Saal", command.saalId().value()));
        saal.saalgroesseAnpassen(command.groesse());
        speichere(saal);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungenWegenUmbauAbsetzen(VorstellungenWegenUmbauAbsetzenCommand command) {
        wochenplaene.findeFreigegebeneAb(command.umbauAb()).forEach(id -> {
            Wochenplan plan = wochenplaene.finde(id).orElseThrow();
            plan.vorstellungenWegenUmbauAbsetzen(command.saalId(), command.umbauAb(), uhr.instant());
            wochenplaene.speichere(plan);
            ereignisse.veroeffentliche(plan.entnehmeEvents());
        });
    }

    private void speichere(Saal saal) {
        saele.speichere(saal);
        ereignisse.veroeffentliche(saal.entnehmeEvents());
    }
}
