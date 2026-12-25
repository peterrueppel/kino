package de.kino.saalverwaltung.adapter.out.persistence;

import de.kino.saalverwaltung.application.port.out.SaalRepository;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final SaalJpaRepository jpa;

    SaalPersistenceAdapter(SaalJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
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
