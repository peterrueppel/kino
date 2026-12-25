package de.kino.kartenverkauf.application.port.out;

import java.util.List;

public interface VerkaufsEreignisse {

    void veroeffentliche(List<Object> domainEvents);
}
