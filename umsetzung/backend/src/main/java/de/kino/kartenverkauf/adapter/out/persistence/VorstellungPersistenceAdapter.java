package de.kino.kartenverkauf.adapter.out.persistence;

import de.kino.kartenverkauf.application.port.out.VorstellungRepository;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.shared.adapter.persistence.Zeilensperre;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class VorstellungPersistenceAdapter implements VorstellungRepository {

    private final VorstellungJpaRepository jpa;
    private final Zeilensperre zeilensperre;

    VorstellungPersistenceAdapter(VorstellungJpaRepository jpa, Zeilensperre zeilensperre) {
        this.jpa = jpa;
        this.zeilensperre = zeilensperre;
    }

    @Override
    public Optional<Vorstellung> finde(VorstellungId id) {
        zeilensperre.sperre(VorstellungJpaEntity.TABELLE, id.value());
        return jpa.findById(id.value()).map(VorstellungJpaEntity::zuDomaene);
    }

    @Override
    public void speichere(Vorstellung vorstellung) {
        jpa.save(VorstellungJpaEntity.von(vorstellung));
    }

    @Override
    public Optional<VorstellungId> findeZuAuftragsnummer(Auftragsnummer auftragsnummer) {
        return jpa.findeIdZuAuftragsnummer(auftragsnummer.value()).map(VorstellungId::new);
    }

    @Override
    public List<VorstellungId> findeMitAbgelaufenenReservierungen(Instant zeitpunkt) {
        return jpa.findeIdsMitAbgelaufenenReservierungen(zeitpunkt).stream().map(VorstellungId::new).toList();
    }
}
