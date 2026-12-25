package de.kino.saalbetrieb.application.service;

import de.kino.saalbetrieb.application.port.in.EinlassKontrollieren;
import de.kino.saalbetrieb.application.port.in.KinokarteEntwertenCommand;
import de.kino.saalbetrieb.application.port.out.KinokarteRepository;
import de.kino.saalbetrieb.application.port.out.TagesablaufRepository;
import de.kino.saalbetrieb.domain.model.Einlass;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import de.kino.saalbetrieb.domain.model.KinokarteUnbekannt;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import de.kino.shared.domain.Ortszeit;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EinlassKontrollierenService implements EinlassKontrollieren {

    private final KinokarteRepository kinokarten;
    private final TagesablaufRepository tagesablaeufe;
    private final Clock uhr;

    public EinlassKontrollierenService(KinokarteRepository kinokarten, TagesablaufRepository tagesablaeufe, Clock uhr) {
        this.kinokarten = kinokarten;
        this.tagesablaeufe = tagesablaeufe;
        this.uhr = uhr;
    }

    /** Beginnt eine Vorstellung kurz vor Mitternacht, dauert ihr Einlass bis in den nächsten Tag. Deshalb ab gestern. */
    @Override
    @Transactional(readOnly = true)
    public List<Einlass> einlassAnzeigen() {
        Instant jetzt = uhr.instant();
        LocalDate heute = Ortszeit.tagVon(jetzt);
        return Stream.of(heute.minusDays(1), heute, heute.plusDays(1))
                .flatMap(tag -> tagesablaeufe.findeZuTag(tag).stream())
                .map(tagesablaeufe::finde)
                .flatMap(Optional::stream)
                .map(Tagesablauf::einlaesse)
                .flatMap(List::stream)
                .filter(einlass -> !einlass.istZuEnde(jetzt))
                .sorted(Comparator.comparing(Einlass::vorstellungsbeginn).thenComparing(Einlass::saalName))
                .toList();
    }

    @Override
    @Transactional
    public void kinokarteEntwerten(KinokarteEntwertenCommand command) {
        Kinokarte kinokarte = kinokarten.finde(command.kartennummer()).orElseThrow(KinokarteUnbekannt::new);
        kinokarte.kinokarteEntwerten(command.vorstellungId(), istEinlass(command.vorstellungId()));
        kinokarten.speichere(kinokarte);
    }

    private boolean istEinlass(VorstellungId vorstellungId) {
        return tagesablaeufe.findeZuVorstellung(vorstellungId).flatMap(tagesablaeufe::finde).stream()
                .flatMap(ablauf -> ablauf.einlaesse().stream())
                .anyMatch(einlass -> einlass.vorstellungId().equals(vorstellungId) && einlass.istOffen(uhr.instant()));
    }
}
