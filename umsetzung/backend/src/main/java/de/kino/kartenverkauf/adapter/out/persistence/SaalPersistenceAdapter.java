package de.kino.kartenverkauf.adapter.out.persistence;

import de.kino.kartenverkauf.application.port.out.SaalRepository;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalId;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final VerkaufSaalJpaRepository jpa;

    SaalPersistenceAdapter(VerkaufSaalJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
        return jpa.findById(id.value()).map(VerkaufSaalJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Saal saal) {
        jpa.save(VerkaufSaalJpaEntity.von(saal));
    }
}
