package de.kino.saalverwaltung.application.port.out;

import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import java.util.List;
import java.util.Optional;

public interface SaalRepository {

    Optional<Saal> finde(SaalId id);

    /** Lässt keine zwei Säle mit demselben Namen zu. */
    void speichere(Saal saal);

    /** Vergleicht mit {@link Saal#vergleichsname}. */
    Optional<SaalId> findeZuName(String name);

    List<Saal> findeAlle();
}
