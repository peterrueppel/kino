package de.kino.kartenverkauf.application.port.out;

import de.kino.kartenverkauf.domain.model.Saal;
import de.kino.kartenverkauf.domain.model.SaalId;
import java.util.Optional;

public interface SaalRepository {

    Optional<Saal> finde(SaalId id);

    void speichere(Saal saal);
}
