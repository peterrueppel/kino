package de.kino.programm.application.port.out;

import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalId;
import java.util.List;
import java.util.Optional;

public interface SaalRepository {

    Optional<Saal> finde(SaalId id);

    void speichere(Saal saal);

    List<SaalId> findeAlle();
}
