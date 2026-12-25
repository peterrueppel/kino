package de.kino.saalverwaltung.application.service;

import de.kino.InMemory;
import de.kino.saalverwaltung.application.port.out.SaalRepository;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;
import java.util.Optional;

public class InMemorySaalRepository extends InMemory<SaalId, Saal> implements SaalRepository {

    public InMemorySaalRepository() {
        super(Saal::id);
    }

    @Override
    public List<Saal> findeAlle() {
        return alle();
    }

    @Override
    public Optional<SaalId> findeZuName(String name) {
        return alle().stream().filter(s -> Saal.vergleichsname(s.name()).equals(Saal.vergleichsname(name)))
                .map(Saal::id).findFirst();
    }
}
