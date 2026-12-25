package de.kino.abrechnung.adapter.out.persistence;

import de.kino.abrechnung.application.port.out.WochenabrechnungRepository;
import de.kino.abrechnung.domain.model.KinowocheBereitsAbgerechnet;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

@Repository
class WochenabrechnungPersistenceAdapter implements WochenabrechnungRepository {

    private final WochenabrechnungJpaRepository jpa;

    WochenabrechnungPersistenceAdapter(WochenabrechnungJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<Wochenabrechnung> finde(WochenabrechnungId id) {
        return jpa.findById(id.value()).map(WochenabrechnungJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Wochenabrechnung abrechnung) {
        try {
            jpa.saveAndFlush(WochenabrechnungJpaEntity.von(abrechnung));
        } catch (DataIntegrityViolationException e) {
            throw new KinowocheBereitsAbgerechnet();
        }
    }

    @Override
    public Optional<WochenabrechnungId> findeZuErstemTag(LocalDate ersterTag) {
        return jpa.findeIdZuErstemTag(ersterTag).map(WochenabrechnungId::new);
    }

    @Override
    public List<WochenabrechnungId> findeZuVorstellung(VorstellungId vorstellungId) {
        return jpa.findeIdsZuVorstellung(vorstellungId.value()).stream().map(WochenabrechnungId::new).toList();
    }
}
