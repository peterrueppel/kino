package de.kino.programm.application.service;

import de.kino.programm.application.port.in.PlanungsAnsicht;
import de.kino.programm.application.port.in.PlanungsEintrag;
import de.kino.programm.application.port.in.WochenplanAnsicht;
import de.kino.programm.application.port.in.WochenplanEintrag;
import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Vorstellung;
import de.kino.programm.domain.model.Wochenplan;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Bildet die Read Models zu einem Wochenplan, nach Beginn sortiert, bei gleichem Beginn nach Saal. */
final class Wochenplansichten {

    private Wochenplansichten() {
    }

    /** Öffentlich: nur öffentliche und nicht abgesetzte Vorstellungen. */
    static WochenplanAnsicht oeffentlich(Wochenplan wochenplan, SaalRepository saele) {
        Map<SaalId, Saal> jeId = saeleDes(wochenplan, saele);
        return new WochenplanAnsicht(wochenplan.id(), wochenplan.ersterTag(), sortiert(wochenplan, jeId)
                .filter(v -> v.art().oeffentlich() && !v.istAbgesetzt())
                .map(v -> new WochenplanEintrag(v.id(), v.art(), v.filmId(), v.titel(), v.altersfreigabe(),
                        jeId.get(v.saalId()).name(), v.beginn(), v.ende(), v.kartenpreis(),
                        v.filmplakat()))
                .toList());
    }

    static PlanungsAnsicht planung(Wochenplan wochenplan, SaalRepository saele) {
        Map<SaalId, Saal> jeId = saeleDes(wochenplan, saele);
        List<PlanungsEintrag> eintraege = sortiert(wochenplan, jeId)
                .map(v -> new PlanungsEintrag(v.id(), v.art(), v.filmId(), v.titel(), v.altersfreigabe(), v.werbung(),
                        v.eisverkauf(), v.saalId(), jeId.get(v.saalId()).name(), v.beginn(), v.ende(), v.kartenpreis(),
                        v.zusatzvorstellung(), v.absetzungsgrund()))
                .toList();
        return new PlanungsAnsicht(wochenplan.id(), wochenplan.ersterTag(), wochenplan.status(), wochenplan.offenerErsatz(), eintraege);
    }

    /** Immer in derselben Reihenfolge, damit sich gleichzeitige Änderungen beim Sperren der Säle nicht verklemmen. */
    static Map<SaalId, Saal> saeleDes(Wochenplan wochenplan, SaalRepository saele) {
        return wochenplan.vorstellungen().stream()
                .map(Vorstellung::saalId)
                .distinct()
                .sorted(Comparator.comparing(SaalId::value))
                .map(id -> saele.finde(id).orElseThrow())
                .collect(Collectors.toMap(Saal::id, Function.identity()));
    }

    private static Stream<Vorstellung> sortiert(Wochenplan wochenplan, Map<SaalId, Saal> saele) {
        return wochenplan.vorstellungen().stream()
                .sorted(Comparator.comparing(Vorstellung::beginn)
                        .thenComparing(v -> saele.get(v.saalId()).name())
                        .thenComparing(v -> v.id().value()));
    }
}
