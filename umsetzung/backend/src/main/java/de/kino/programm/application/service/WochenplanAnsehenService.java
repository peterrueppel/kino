package de.kino.programm.application.service;

import de.kino.programm.application.port.in.WochenplanAnsehen;
import de.kino.programm.application.port.in.WochenplanAnsicht;
import de.kino.programm.application.port.in.WochenplanAnzeigenQuery;
import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.application.port.out.WochenplanRepository;
import de.kino.programm.domain.model.WochenplanStatus;
import de.kino.programm.domain.model.WochenplanUnbekannt;
import java.time.Clock;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WochenplanAnsehenService implements WochenplanAnsehen {

    private final WochenplanRepository wochenplaene;
    private final SaalRepository saele;
    private final Clock uhr;

    public WochenplanAnsehenService(WochenplanRepository wochenplaene, SaalRepository saele, Clock uhr) {
        this.wochenplaene = wochenplaene;
        this.saele = saele;
        this.uhr = uhr;
    }

    /** Ein Entwurf gilt als unbekannt, damit er nach außen nicht sichtbar wird. */
    @Override
    @Transactional(readOnly = true)
    public WochenplanAnsicht wochenplanAnzeigen(WochenplanAnzeigenQuery query) {
        return wochenplaene.findeZuTag(query.tag())
                .flatMap(wochenplaene::finde)
                .filter(wochenplan -> wochenplan.status() == WochenplanStatus.FREIGEGEBEN)
                .map(plan -> kommende(Wochenplansichten.oeffentlich(plan, saele)))
                .orElseThrow(WochenplanUnbekannt::new);
    }

    private WochenplanAnsicht kommende(WochenplanAnsicht plan) {
        Instant jetzt = uhr.instant();
        return new WochenplanAnsicht(plan.wochenplanId(), plan.ersterTag(),
                plan.eintraege().stream().filter(v -> jetzt.isBefore(v.beginn())).toList());
    }
}
