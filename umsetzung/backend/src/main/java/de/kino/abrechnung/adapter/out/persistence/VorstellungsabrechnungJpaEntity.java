package de.kino.abrechnung.adapter.out.persistence;

import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = VorstellungsabrechnungJpaEntity.TABELLE)
class VorstellungsabrechnungJpaEntity {

    static final String TABELLE = "vorstellungsabrechnung";

    @Id
    private UUID id;

    @Column(nullable = false, length = 1_000_000)
    private String titel;

    @Column(nullable = false)
    private Instant beginn;

    private long platzanzahl;

    private long verkaufteKinokarten;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal einnahmen;

    @Column(nullable = false)
    private String waehrung;

    private boolean abgesetzt;

    @ElementCollection
    @CollectionTable(name = "vorstellungsabrechnung_auftrag", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @Column(name = "auftragsnummer")
    private Set<String> verbuchteAuftraege = new HashSet<>();

    @ElementCollection
    @CollectionTable(name = "vorstellungsabrechnung_rueckgabe", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @Column(name = "kartennummer")
    private Set<String> zurueckgegebeneKinokarten = new HashSet<>();

    protected VorstellungsabrechnungJpaEntity() {
    }

    static VorstellungsabrechnungJpaEntity von(Vorstellungsabrechnung v) {
        VorstellungsabrechnungJpaEntity entity = new VorstellungsabrechnungJpaEntity();
        entity.id = v.id().value();
        entity.titel = v.titel();
        entity.beginn = v.beginn();
        entity.platzanzahl = v.platzanzahl();
        entity.verkaufteKinokarten = v.verkaufteKinokarten();
        entity.einnahmen = v.einnahmen().betrag();
        entity.waehrung = v.einnahmen().waehrung();
        entity.abgesetzt = v.abgesetzt();
        entity.verbuchteAuftraege.addAll(v.verbuchteAuftraege());
        entity.zurueckgegebeneKinokarten.addAll(v.zurueckgegebeneKinokarten());
        return entity;
    }

    Vorstellungsabrechnung zuDomaene() {
        return Vorstellungsabrechnung.rekonstituieren(new VorstellungId(id), titel, beginn, platzanzahl,
                verkaufteKinokarten, new Geldbetrag(einnahmen, waehrung), verbuchteAuftraege, zurueckgegebeneKinokarten,
                abgesetzt);
    }
}
