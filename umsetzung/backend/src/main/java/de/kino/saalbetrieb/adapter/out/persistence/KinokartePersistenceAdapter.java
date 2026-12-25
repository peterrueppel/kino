package de.kino.saalbetrieb.adapter.out.persistence;

import de.kino.saalbetrieb.application.port.out.KinokarteRepository;
import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class KinokartePersistenceAdapter implements KinokarteRepository {

    private final KinokarteJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    KinokartePersistenceAdapter(KinokarteJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Kinokarte> finde(Kartennummer id) {
        zeilensperre.sperre(KinokarteJpaEntity.TABELLE, id.value());
        return jpa.findById(id.value()).map(KinokarteJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Kinokarte kinokarte) {
        jpa.save(KinokarteJpaEntity.von(kinokarte));
    }
}
