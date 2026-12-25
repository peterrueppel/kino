package de.kino.saalbetrieb.application.port.out;

import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.Tagesablauf;
import de.kino.saalbetrieb.domain.model.TagesablaufId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TagesablaufRepository {

    Optional<Tagesablauf> finde(TagesablaufId id);

    void speichere(Tagesablauf tagesablauf);

    Optional<TagesablaufId> findeZuVorstellung(VorstellungId vorstellungId);

    Optional<TagesablaufId> findeZuSaalUndTag(SaalId saalId, LocalDate tag);

    List<TagesablaufId> findeZuTag(LocalDate tag);
}
