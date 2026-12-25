package de.kino.saalbetrieb.application.service;

import de.kino.InMemory;
import de.kino.saalbetrieb.application.port.out.TagesablaufRepository;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.TagesablaufId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public class InMemoryTagesablaufRepository extends InMemory<TagesablaufId, Tagesablauf> implements TagesablaufRepository {

    public InMemoryTagesablaufRepository() {
        super(Tagesablauf::id);
    }

    @Override
    public Optional<TagesablaufId> findeZuVorstellung(VorstellungId vorstellungId) {
        return alle().stream()
                .filter(t -> t.ablaufpunkte().stream().anyMatch(p -> p.vorstellungId().equals(vorstellungId)))
                .map(Tagesablauf::id).findFirst();
    }

    @Override
    public Optional<TagesablaufId> findeZuSaalUndTag(SaalId saalId, LocalDate tag) {
        return alle().stream().filter(t -> t.saalId().equals(saalId) && t.tag().equals(tag)).map(Tagesablauf::id)
                .findFirst();
    }

    @Override
    public List<TagesablaufId> findeZuTag(LocalDate tag) {
        return alle().stream().filter(t -> t.tag().equals(tag)).map(Tagesablauf::id).toList();
    }
}
