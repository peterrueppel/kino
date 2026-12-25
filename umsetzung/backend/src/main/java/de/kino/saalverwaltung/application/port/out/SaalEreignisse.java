package de.kino.saalverwaltung.application.port.out;

import java.util.List;

public interface SaalEreignisse {

    void veroeffentliche(List<Object> domainEvents);
}
