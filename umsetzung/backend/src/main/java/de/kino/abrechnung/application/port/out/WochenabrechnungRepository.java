package de.kino.abrechnung.application.port.out;

import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import java.time.LocalDate;
import java.util.Optional;

public interface WochenabrechnungRepository {

    Optional<Wochenabrechnung> finde(WochenabrechnungId id);

    /** Lässt keine zwei Wochenabrechnungen mit demselben ersten Tag zu. */
    void speichere(Wochenabrechnung abrechnung);

    Optional<WochenabrechnungId> findeZuErstemTag(LocalDate ersterTag);
}
