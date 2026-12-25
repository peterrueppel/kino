package de.kino.saalbetrieb.application.service;

import de.kino.InMemory;
import de.kino.saalbetrieb.application.port.out.KinokarteRepository;
import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.Kinokarte;

public class InMemoryKinokarteRepository extends InMemory<Kartennummer, Kinokarte> implements KinokarteRepository {

    public InMemoryKinokarteRepository() {
        super(Kinokarte::id);
    }
}
