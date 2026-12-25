package de.kino.saalverwaltung.adapter.out.persistence;

import de.kino.saalverwaltung.application.port.out.SaalRepository;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final SaalJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    SaalPersistenceAdapter(SaalJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
        zeilensperre.sperre("saalverwaltung_saal", id.value());
        return jpa.findById(id.value()).map(SaalJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Saal saal) {
        jpa.save(SaalJpaEntity.von(saal));
    }

    @Override
    public List<Saal> findeAlle() {
        return jpa.findAll().stream().map(SaalJpaEntity::zuDomaene).toList();
    }
}
