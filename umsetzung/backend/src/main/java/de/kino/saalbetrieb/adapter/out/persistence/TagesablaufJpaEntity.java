package de.kino.saalbetrieb.adapter.out.persistence;

import de.kino.saalbetrieb.domain.model.Ablaufpunkt;
import de.kino.saalbetrieb.domain.model.AblaufpunktArt;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.TagesablaufId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = TagesablaufJpaEntity.TABELLE, uniqueConstraints = @UniqueConstraint(columnNames = {"saal_id", "tag"}))
class TagesablaufJpaEntity {

    static final String TABELLE = "tagesablauf";

    @Id
    private UUID id;

    @Column(name = "saal_id", nullable = false)
    private UUID saalId;

    @Column(nullable = false, length = 1_000_000)
    private String saalName;

    @Column(nullable = false)
    private LocalDate tag;

    @ElementCollection
    @CollectionTable(name = "tagesablauf_ablaufpunkt", joinColumns = @JoinColumn(name = "tagesablauf_id"))
    @OrderColumn(name = "position")
    private List<AblaufpunktEmbeddable> ablaufpunkte = new ArrayList<>();

    protected TagesablaufJpaEntity() {
    }

    static TagesablaufJpaEntity von(Tagesablauf ablauf) {
        TagesablaufJpaEntity entity = new TagesablaufJpaEntity();
        entity.id = ablauf.id().value();
        entity.saalId = ablauf.saalId().value();
        entity.saalName = ablauf.saalName();
        entity.tag = ablauf.tag();
        ablauf.ablaufpunkte().forEach(p -> entity.ablaufpunkte.add(new AblaufpunktEmbeddable(p.vorstellungId().value(),
                p.art(), p.bezeichnung(), p.beginn(), p.ende(), p.sonderveranstaltung())));
        return entity;
    }

    Tagesablauf zuDomaene() {
        return Tagesablauf.rekonstituieren(new TagesablaufId(id), new SaalId(saalId), saalName, tag,
                ablaufpunkte.stream().map(p -> new Ablaufpunkt(new VorstellungId(p.vorstellungId()), p.art(),
                        p.bezeichnung(), p.beginn(), p.ende(), p.sonderveranstaltung())).toList());
    }

    @Embeddable
    record AblaufpunktEmbeddable(UUID vorstellungId, @Enumerated(EnumType.STRING) AblaufpunktArt art,
            @Column(length = 1_000_000) String bezeichnung, Instant beginn, Instant ende, boolean sonderveranstaltung) {
    }
}
