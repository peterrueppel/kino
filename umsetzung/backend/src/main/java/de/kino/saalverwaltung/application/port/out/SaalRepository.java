package de.kino.saalverwaltung.application.port.out;

import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;
import java.util.Optional;

public interface SaalRepository {

    Optional<Saal> finde(SaalId id);

    void speichere(Saal saal);

    List<Saal> findeAlle();
}
