package de.kino.saalbetrieb.application.service;

import de.kino.saalbetrieb.application.port.in.AblaufplaeneAnsehen;
import de.kino.saalbetrieb.application.port.in.Gesamtablaufplan;
import de.kino.saalbetrieb.application.port.in.GesamtablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.application.port.in.Tagesablaufplan;
import de.kino.saalbetrieb.application.port.in.TagesablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.application.port.out.TagesablaufRepository;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.TagesablaufUnbekannt;
import java.util.Comparator;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AblaufplaeneAnsehenService implements AblaufplaeneAnsehen {

    private final TagesablaufRepository tagesablaeufe;

    public AblaufplaeneAnsehenService(TagesablaufRepository tagesablaeufe) {
        this.tagesablaeufe = tagesablaeufe;
    }

    @Override
    @Transactional(readOnly = true)
    public Tagesablaufplan tagesablaufplanAnzeigen(TagesablaufplanAnzeigenQuery query) {
        return tagesablaeufe.findeZuSaalUndTag(query.saalId(), query.tag())
                .flatMap(tagesablaeufe::finde)
                .map(AblaufplaeneAnsehenService::plan)
                .orElseThrow(TagesablaufUnbekannt::new);
    }

    /** Die Säle sind nach Name sortiert. */
    @Override
    @Transactional(readOnly = true)
    public Gesamtablaufplan gesamtablaufplanAnzeigen(GesamtablaufplanAnzeigenQuery query) {
        return new Gesamtablaufplan(query.tag(), tagesablaeufe.findeZuTag(query.tag()).stream()
                .map(tagesablaeufe::finde)
                .flatMap(Optional::stream)
                .map(AblaufplaeneAnsehenService::plan)
                .sorted(Comparator.comparing(Tagesablaufplan::saalName).thenComparing(plan -> plan.saalId().value()))
                .toList());
    }

    private static Tagesablaufplan plan(Tagesablauf ablauf) {
        return new Tagesablaufplan(ablauf.saalId(), ablauf.saalName(), ablauf.tag(), ablauf.ablaufpunkte());
    }
}
