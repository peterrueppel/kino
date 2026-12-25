package de.kino.programm.adapter.out.persistence;

import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final ProgrammSaalJpaRepository jpa;

    SaalPersistenceAdapter(ProgrammSaalJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
        return jpa.findById(id.value()).map(ProgrammSaalJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Saal saal) {
        jpa.save(ProgrammSaalJpaEntity.von(saal));
    }

    @Override
    public List<SaalId> findeAlle() {
        return jpa.findeAlleIds().stream().map(SaalId::new).toList();
    }
}
