package de.kino.programm.adapter.out.persistence;

import de.kino.programm.application.port.out.WochenplanRepository;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanExistiertBereits;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanStatus;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

@Repository
class WochenplanPersistenceAdapter implements WochenplanRepository {

    /** Eine Kinowoche beginnt an ihrem ersten Tag und endet sechs Tage später. */
    private static final int TAGE_BIS_ZUM_LETZTEN = 6;

    private final WochenplanJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    WochenplanPersistenceAdapter(WochenplanJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Wochenplan> finde(WochenplanId id) {
        zeilensperre.sperre("wochenplan", id.value());
        return jpa.findById(id.value()).map(WochenplanJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Wochenplan wochenplan) {
        try {
            jpa.saveAndFlush(WochenplanJpaEntity.von(wochenplan));
        } catch (DataIntegrityViolationException e) {
            // Zwei gleichzeitige Anlagen derselben Kinowoche: Die einzige Eindeutigkeit der Tabelle ist der erste Tag.
            throw new WochenplanExistiertBereits();
        }
    }

    @Override
    public Optional<WochenplanId> findeZuTag(LocalDate tag) {
        return jpa.findeIdMitErstemTagZwischen(tag.minusDays(TAGE_BIS_ZUM_LETZTEN), tag).map(WochenplanId::new);
    }

    @Override
    public Optional<LocalDate> findeErstenTag(WochenplanId id) {
        return jpa.findeErstenTag(id.value());
    }

    @Override
    public List<WochenplanId> findeFreigegebeneAb(LocalDate tag) {
        return jpa.findeIdsMitStatusAb(WochenplanStatus.FREIGEGEBEN, tag.minusDays(TAGE_BIS_ZUM_LETZTEN)).stream()
                .map(WochenplanId::new).toList();
    }
}
