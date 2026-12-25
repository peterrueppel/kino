package de.kino.programm.application.port.out;

import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanId;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WochenplanRepository {

    Optional<Wochenplan> finde(WochenplanId id);

    /** Lässt keine zwei Wochenpläne mit demselben ersten Tag zu. */
    void speichere(Wochenplan wochenplan);

    /** Wochenplan, in dessen Kinowoche der Tag fällt. */
    Optional<WochenplanId> findeZuTag(LocalDate tag);

    /** Erster Tag eines Wochenplans. Er ändert sich nie. */
    Optional<LocalDate> findeErstenTag(WochenplanId id);

    /** Freigegebene Wochenpläne, deren Kinowoche an oder nach dem Tag endet. */
    List<WochenplanId> findeFreigegebeneAb(LocalDate tag);
}
