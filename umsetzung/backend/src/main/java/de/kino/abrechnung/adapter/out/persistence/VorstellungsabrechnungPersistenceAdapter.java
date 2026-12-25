package de.kino.abrechnung.adapter.out.persistence;

import de.kino.abrechnung.application.port.out.VorstellungsabrechnungRepository;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.shared.adapter.persistence.Zeilensperre;
import de.kino.shared.domain.Ortszeit;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class VorstellungsabrechnungPersistenceAdapter implements VorstellungsabrechnungRepository {

    private final VorstellungsabrechnungJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    VorstellungsabrechnungPersistenceAdapter(VorstellungsabrechnungJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Vorstellungsabrechnung> finde(VorstellungId id) {
        zeilensperre.sperre(VorstellungsabrechnungJpaEntity.TABELLE, id.value());
        return jpa.findById(id.value()).map(VorstellungsabrechnungJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Vorstellungsabrechnung abrechnung) {
        jpa.save(VorstellungsabrechnungJpaEntity.von(abrechnung));
    }

    @Override
    public List<VorstellungId> findeImZeitraum(LocalDate von, LocalDate bis) {
        return jpa.findeIdsMitBeginn(Ortszeit.beginnVon(von), Ortszeit.beginnVon(bis.plusDays(1))).stream()
                .map(VorstellungId::new).toList();
    }

    @Override
    public List<VorstellungId> findeSeitAbrechnungGeaenderte() {
        return jpa.findeIdsMitAbweichung().stream().map(VorstellungId::new).toList();
    }
}
