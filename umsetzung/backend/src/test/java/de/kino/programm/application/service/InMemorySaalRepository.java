package de.kino.programm.application.service;

import de.kino.InMemory;
import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import java.util.List;

public class InMemorySaalRepository extends InMemory<SaalId, Saal> implements SaalRepository {

    public InMemorySaalRepository() {
        super(Saal::id);
    }

    @Override
    public List<SaalId> findeAlle() {
        return List.copyOf(bestand.keySet());
    }
}
