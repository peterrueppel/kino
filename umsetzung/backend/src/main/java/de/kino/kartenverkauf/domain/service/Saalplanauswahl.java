package de.kino.kartenverkauf.domain.service;

import de.kino.kartenverkauf.domain.model.Bestuhlung;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalUnbekannt;
import de.kino.kartenverkauf.domain.model.Saalplan;
import de.kino.shared.domain.Ortszeit;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.Optional;

/** Bestimmt aus den Bestuhlungen des Saals den Saalplan, der am Tag der Vorstellung gilt. */
public class Saalplanauswahl {

    public Saalplan waehle(Optional<Saal> saal, Instant beginn) {
        LocalDate tag = Ortszeit.tagVon(beginn);
        return saal.orElseThrow(SaalUnbekannt::new).bestuhlungen().stream()
                .filter(b -> !b.gueltigAb().isAfter(tag))
                .max(Comparator.comparing(Bestuhlung::gueltigAb))
                .map(Bestuhlung::saalplan)
                .orElseThrow(SaalUnbekannt::new);
    }
}
