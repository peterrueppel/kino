package de.kino.programm.adapter.out.persistence;

import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class SaalPersistenceAdapter implements SaalRepository {

    private final ProgrammSaalJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    SaalPersistenceAdapter(ProgrammSaalJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Saal> finde(SaalId id) {
        zeilensperre.sperre("programm_saal", id.value());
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
