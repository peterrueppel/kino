package de.kino.programm.application.service;

import de.kino.InMemory;
import de.kino.programm.application.port.out.WochenplanRepository;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public class InMemoryWochenplanRepository extends InMemory<WochenplanId, Wochenplan> implements WochenplanRepository {

    public InMemoryWochenplanRepository() {
        super(Wochenplan::id);
    }

    @Override
    public Optional<WochenplanId> findeZuTag(LocalDate tag) {
        return bestand.values().stream()
                .filter(p -> !tag.isBefore(p.ersterTag()) && tag.isBefore(p.ersterTag().plusDays(7)))
                .map(Wochenplan::id).findFirst();
    }

    @Override
    public Optional<LocalDate> findeErstenTag(WochenplanId id) {
        return finde(id).map(Wochenplan::ersterTag);
    }

    @Override
    public List<WochenplanId> findeFreigegebeneAb(LocalDate tag) {
        return bestand.values().stream()
                .filter(p -> p.status() == WochenplanStatus.FREIGEGEBEN && p.ersterTag().plusDays(6).compareTo(tag) >= 0)
                .map(Wochenplan::id).toList();
    }
}
