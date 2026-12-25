package de.kino.kartenverkauf.application.service;

import de.kino.InMemory;
import de.kino.kartenverkauf.application.port.out.SaalRepository;
import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalId;

public class InMemorySaalRepository extends InMemory<SaalId, Saal> implements SaalRepository {

    public InMemorySaalRepository() {
        super(Saal::id);
    }
}
