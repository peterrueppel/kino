package de.kino.abrechnung.application.service;

import de.kino.InMemory;
import de.kino.abrechnung.application.port.out.WochenabrechnungRepository;
import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import java.time.LocalDate;
import java.util.Optional;

public class InMemoryWochenabrechnungRepository extends InMemory<WochenabrechnungId, Wochenabrechnung>
        implements WochenabrechnungRepository {

    public InMemoryWochenabrechnungRepository() {
        super(Wochenabrechnung::id);
    }

    @Override
    public Optional<WochenabrechnungId> findeZuErstemTag(LocalDate ersterTag) {
        return alle().stream().filter(w -> w.ersterTag().equals(ersterTag)).map(Wochenabrechnung::id).findFirst();
    }
}
