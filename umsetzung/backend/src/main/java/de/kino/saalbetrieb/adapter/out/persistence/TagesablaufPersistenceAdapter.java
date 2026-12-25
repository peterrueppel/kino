package de.kino.saalbetrieb.adapter.out.persistence;

import de.kino.saalbetrieb.application.port.out.TagesablaufRepository;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.TagesablaufId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class TagesablaufPersistenceAdapter implements TagesablaufRepository {

    private final TagesablaufJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    TagesablaufPersistenceAdapter(TagesablaufJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Tagesablauf> finde(TagesablaufId id) {
        zeilensperre.sperre(TagesablaufJpaEntity.TABELLE, id.value());
        return jpa.findById(id.value()).map(TagesablaufJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Tagesablauf tagesablauf) {
        jpa.save(TagesablaufJpaEntity.von(tagesablauf));
    }

    @Override
    public Optional<TagesablaufId> findeZuVorstellung(VorstellungId vorstellungId) {
        return jpa.findeIdZuVorstellung(vorstellungId.value()).map(TagesablaufId::new);
    }

    @Override
    public Optional<TagesablaufId> findeZuSaalUndTag(SaalId saalId, LocalDate tag) {
        return jpa.findeIdZuSaalUndTag(saalId.value(), tag).map(TagesablaufId::new);
    }

    @Override
    public List<TagesablaufId> findeZuTag(LocalDate tag) {
        return jpa.findeIdsZuTag(tag).stream().map(TagesablaufId::new).toList();
    }
}
