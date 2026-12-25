package de.kino.programm.adapter.out.persistence;

import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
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
import java.util.UUID;

@Entity
@Table(name = "programm_saal")
class ProgrammSaalJpaEntity {

    @Id
    private UUID id;

    @Column(nullable = false, length = 1_000_000)
    private String name;

    @ElementCollection
    @CollectionTable(name = "programm_saalgroesse", joinColumns = @JoinColumn(name = "saal_id"))
    @OrderColumn(name = "position")
    private List<SaalgroesseEmbeddable> groessen = new ArrayList<>();

    protected ProgrammSaalJpaEntity() {
    }

    static ProgrammSaalJpaEntity von(Saal saal) {
        ProgrammSaalJpaEntity entity = new ProgrammSaalJpaEntity();
        entity.id = saal.id().value();
        entity.name = saal.name();
        saal.groessen().forEach(g -> entity.groessen.add(new SaalgroesseEmbeddable(g.gueltigAb(), g.platzanzahl())));
        return entity;
    }

    Saal zuDomaene() {
        return Saal.rekonstituieren(new SaalId(id), name,
                groessen.stream().map(g -> new Saalgroesse(g.gueltigAb(), g.platzanzahl())).toList());
    }

    @Embeddable
    record SaalgroesseEmbeddable(LocalDate gueltigAb, long platzanzahl) {
    }
}
