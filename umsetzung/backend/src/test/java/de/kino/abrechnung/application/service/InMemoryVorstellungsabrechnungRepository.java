package de.kino.abrechnung.application.service;

import de.kino.InMemory;
import de.kino.abrechnung.application.port.out.VorstellungsabrechnungRepository;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.shared.domain.Ortszeit;
import java.time.LocalDate;
import java.util.List;

public class InMemoryVorstellungsabrechnungRepository extends InMemory<VorstellungId, Vorstellungsabrechnung>
        implements VorstellungsabrechnungRepository {

    public InMemoryVorstellungsabrechnungRepository() {
        super(Vorstellungsabrechnung::id);
    }

    @Override
    public List<VorstellungId> findeImZeitraum(LocalDate von, LocalDate bis) {
        return alle().stream().filter(v -> !Ortszeit.tagVon(v.beginn()).isBefore(von)
                && !Ortszeit.tagVon(v.beginn()).isAfter(bis)).map(Vorstellungsabrechnung::id).toList();
    }
}
