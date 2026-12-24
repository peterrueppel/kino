package de.kino.programm.application.port.out;

import java.util.List;

public interface ProgrammEreignisse {

    void veroeffentliche(List<Object> domainEvents);
}
