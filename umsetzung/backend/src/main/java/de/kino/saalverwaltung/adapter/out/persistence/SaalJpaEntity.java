package de.kino.saalverwaltung.adapter.out.persistence;

import de.kino.saalverwaltung.domain.model.Bestuhlung;
import de.kino.saalverwaltung.domain.model.Reihe;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.Saalplan;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;

@Entity(name = "SaalverwaltungSaal")
@Table(name = "saalverwaltung_saal")
class SaalJpaEntity {

    @Id
    private UUID id;

    @Column(nullable = false, length = 1_000_000)
    private String name;

    /** Sichert ab, dass jeder Saalname nur einmal vorkommt. */
    @Column(nullable = false, unique = true, length = 1_000_000)
    private String vergleichsname;

    /** Alle Reihen aller Bestuhlungen, in ihrer Reihenfolge. */
    @ElementCollection
    @CollectionTable(name = "saalverwaltung_reihe", joinColumns = @JoinColumn(name = "saal_id"))
    @OrderColumn(name = "position")
    private List<ReiheEmbeddable> reihen = new ArrayList<>();

    protected SaalJpaEntity() {
    }

    static SaalJpaEntity von(Saal saal) {
        SaalJpaEntity entity = new SaalJpaEntity();
        entity.id = saal.id().value();
        entity.name = saal.name();
        entity.vergleichsname = Saal.vergleichsname(saal.name());
        for (Bestuhlung bestuhlung : saal.bestuhlungen()) {
            for (Reihe reihe : bestuhlung.saalplan().reihen()) {
                entity.reihen.add(new ReiheEmbeddable(bestuhlung.gueltigAb(), reihe.bezeichnung(), reihe.anzahlPlaetze()));
            }
        }
        return entity;
    }

    Saal zuDomaene() {
        Map<LocalDate, List<Reihe>> jeTag = new TreeMap<>();
        reihen.forEach(r -> jeTag.computeIfAbsent(r.gueltigAb(), tag -> new ArrayList<>())
                .add(new Reihe(r.bezeichnung(), r.anzahlPlaetze())));
        return Saal.rekonstituieren(new SaalId(id), name, jeTag.entrySet().stream()
                .map(e -> new Bestuhlung(e.getKey(), new Saalplan(e.getValue()))).toList());
    }

    @Embeddable
    record ReiheEmbeddable(LocalDate gueltigAb, String bezeichnung, long anzahlPlaetze) {
    }
}
