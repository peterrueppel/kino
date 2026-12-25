package de.kino.kartenverkauf.adapter.out.persistence;

import de.kino.kartenverkauf.domain.model.Bestuhlung;
import de.kino.kartenverkauf.domain.model.Reihe;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalId;
import de.kino.kartenverkauf.domain.model.Saalplan;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "kartenverkauf_saal")
class VerkaufSaalJpaEntity {

    @Id
    private UUID id;

    /** Alle Reihen aller Bestuhlungen, in ihrer Reihenfolge. */
    @ElementCollection
    @CollectionTable(name = "kartenverkauf_saal_reihe", joinColumns = @JoinColumn(name = "saal_id"))
    @OrderColumn(name = "position")
    private List<SaalReiheEmbeddable> reihen = new ArrayList<>();

    protected VerkaufSaalJpaEntity() {
    }

    static VerkaufSaalJpaEntity von(Saal saal) {
        VerkaufSaalJpaEntity entity = new VerkaufSaalJpaEntity();
        entity.id = saal.id().value();
        saal.bestuhlungen().forEach(b -> b.saalplan().reihen().forEach(r ->
                entity.reihen.add(new SaalReiheEmbeddable(b.gueltigAb(), r.bezeichnung(), r.anzahlPlaetze()))));
        return entity;
    }

    Saal zuDomaene() {
        Map<LocalDate, List<Reihe>> jeTag = new LinkedHashMap<>();
        reihen.forEach(r -> jeTag.computeIfAbsent(r.gueltigAb(), tag -> new ArrayList<>())
                .add(new Reihe(r.bezeichnung(), r.anzahlPlaetze())));
        return Saal.rekonstituieren(new SaalId(id), jeTag.entrySet().stream()
                .map(e -> new Bestuhlung(e.getKey(), new Saalplan(e.getValue()))).toList());
    }

    @Embeddable
    record SaalReiheEmbeddable(LocalDate gueltigAb, String bezeichnung, long anzahlPlaetze) {
    }
}
