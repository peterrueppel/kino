package de.kino.saalverwaltung.adapter.out.persistence;

import de.kino.saalverwaltung.application.port.out.SaalRepository;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.SaalnameBereitsVergeben;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.util.List;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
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
        try {
            jpa.saveAndFlush(SaalJpaEntity.von(saal));
        } catch (DataIntegrityViolationException e) {
            // Zwei gleichzeitige Einrichtungen: Die einzige Eindeutigkeit der Tabelle ist der Name.
            throw new SaalnameBereitsVergeben();
        }
    }

    @Override
    public Optional<SaalId> findeZuName(String name) {
        return jpa.findeIdZuVergleichsname(Saal.vergleichsname(name)).map(SaalId::new);
    }

    @Override
    public List<Saal> findeAlle() {
        return jpa.findAll().stream().map(SaalJpaEntity::zuDomaene).toList();
    }
}
