package de.kino.abrechnung.adapter.out.persistence;

import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "wochenabrechnung")
class WochenabrechnungJpaEntity {

    @Id
    private UUID id;

    /** Sichert ab, dass jede Kinowoche nur einmal abgerechnet wird. */
    @Column(nullable = false, unique = true)
    private LocalDate ersterTag;

    @ElementCollection
    @CollectionTable(name = "wochenabrechnung_position", joinColumns = @JoinColumn(name = "wochenabrechnung_id"))
    @OrderColumn(name = "position")
    private List<PositionEmbeddable> positionen = new ArrayList<>();

    protected WochenabrechnungJpaEntity() {
    }

    static WochenabrechnungJpaEntity von(Wochenabrechnung abrechnung) {
        WochenabrechnungJpaEntity entity = new WochenabrechnungJpaEntity();
        entity.id = abrechnung.id().value();
        entity.ersterTag = abrechnung.ersterTag();
        abrechnung.positionen().forEach(p -> entity.positionen.add(new PositionEmbeddable(p.vorstellungId().value(),
                p.titel(), p.beginn(), p.verkaufteKinokarten(), p.einnahmen().betrag(), p.einnahmen().waehrung())));
        return entity;
    }

    Wochenabrechnung zuDomaene() {
        return Wochenabrechnung.rekonstituieren(new WochenabrechnungId(id), ersterTag, positionen.stream()
                .map(p -> new Abrechnungsposition(new VorstellungId(p.vorstellungId()), p.titel(), p.beginn(),
                        p.verkaufteKinokarten(), new Geldbetrag(p.einnahmen(), p.waehrung()))).toList());
    }

    @Embeddable
    record PositionEmbeddable(UUID vorstellungId, @Column(length = 1_000_000) String titel, Instant beginn,
            long verkaufteKinokarten, @Column(precision = 19, scale = 2) BigDecimal einnahmen, String waehrung) {
    }
}
