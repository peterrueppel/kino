package de.kino.saalbetrieb.application.service;

import de.kino.saalbetrieb.application.port.in.KinokarteBereitstellenCommand;
import de.kino.saalbetrieb.application.port.in.KinokarteSperrenCommand;
import de.kino.saalbetrieb.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.saalbetrieb.application.port.in.TagesablaufErstellenCommand;
import de.kino.saalbetrieb.application.port.in.VorstellungErgaenzenCommand;
import de.kino.saalbetrieb.application.port.in.VorstellungStreichenCommand;
import de.kino.saalbetrieb.application.port.out.KinokarteRepository;
import de.kino.saalbetrieb.application.port.out.TagesablaufRepository;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Läuft nach dem Commit des auslösenden Kontexts, deshalb je Aufruf in einer eigenen Transaktion. */
@Service
public class ProgrammUndVerkaeufeUebernehmenService implements ProgrammUndVerkaeufeUebernehmen {

    private final TagesablaufRepository tagesablaeufe;
    private final KinokarteRepository kinokarten;

    public ProgrammUndVerkaeufeUebernehmenService(TagesablaufRepository tagesablaeufe, KinokarteRepository kinokarten) {
        this.tagesablaeufe = tagesablaeufe;
        this.kinokarten = kinokarten;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void tagesablaufErstellen(TagesablaufErstellenCommand c) {
        tagesablaeufe.speichere(
                Tagesablauf.tagesablaufErstellen(c.saalId(), c.saalName(), c.tag(), c.ablaufpunkte()));
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungErgaenzen(VorstellungErgaenzenCommand c) {
        Tagesablauf ablauf = tagesablaeufe.findeZuSaalUndTag(c.saalId(), c.tag())
                .flatMap(tagesablaeufe::finde)
                .orElseGet(() -> Tagesablauf.tagesablaufErstellen(c.saalId(), c.saalName(), c.tag(), List.of()));
        ablauf.vorstellungErgaenzen(c.ablaufpunkte());
        tagesablaeufe.speichere(ablauf);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungStreichen(VorstellungStreichenCommand command) {
        tagesablaeufe.findeZuVorstellung(command.vorstellungId()).flatMap(tagesablaeufe::finde).ifPresent(ablauf -> {
            ablauf.vorstellungStreichen(command.vorstellungId());
            tagesablaeufe.speichere(ablauf);
        });
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void kinokarteBereitstellen(KinokarteBereitstellenCommand c) {
        // Eine wiederholte Meldung darf eine schon entwertete oder gesperrte Kinokarte nicht zurücksetzen.
        if (kinokarten.finde(c.kartennummer()).isEmpty()) {
            kinokarten.speichere(Kinokarte.kinokarteBereitstellen(c.kartennummer(), c.vorstellungId(), c.platz()));
        }
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void kinokarteSperren(KinokarteSperrenCommand command) {
        kinokarten.finde(command.kartennummer()).ifPresent(kinokarte -> {
            kinokarte.kinokarteSperren();
            kinokarten.speichere(kinokarte);
        });
    }
}
