package de.kino.kartenverkauf.adapter.out.persistence;

import de.kino.kartenverkauf.application.port.out.SaalRepository;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalId;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final VerkaufSaalJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    SaalPersistenceAdapter(VerkaufSaalJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
        zeilensperre.sperre("kartenverkauf_saal", id.value());
        return jpa.findById(id.value()).map(VerkaufSaalJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Saal saal) {
        jpa.save(VerkaufSaalJpaEntity.von(saal));
    }
}
