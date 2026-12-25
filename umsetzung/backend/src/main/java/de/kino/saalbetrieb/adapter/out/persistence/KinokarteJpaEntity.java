package de.kino.saalbetrieb.adapter.out.persistence;

import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = KinokarteJpaEntity.TABELLE)
class KinokarteJpaEntity {

    static final String TABELLE = "saalbetrieb_kinokarte";

    @Id
    private String id;

    @Column(nullable = false)
    private UUID vorstellungId;

    @Column(nullable = false)
    private String platz;

    private boolean entwertet;

    private boolean gesperrt;

    protected KinokarteJpaEntity() {
    }

    static KinokarteJpaEntity von(Kinokarte kinokarte) {
        KinokarteJpaEntity entity = new KinokarteJpaEntity();
        entity.id = kinokarte.id().value();
        entity.vorstellungId = kinokarte.vorstellungId().value();
        entity.platz = kinokarte.platz();
        entity.entwertet = kinokarte.entwertet();
        entity.gesperrt = kinokarte.gesperrt();
        return entity;
    }

    Kinokarte zuDomaene() {
        return Kinokarte.rekonstituieren(
                new Kartennummer(id), new VorstellungId(vorstellungId), platz, entwertet, gesperrt);
    }
}
