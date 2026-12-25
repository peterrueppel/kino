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

    private final InMemoryWochenabrechnungRepository wochen;

    public InMemoryVorstellungsabrechnungRepository(InMemoryWochenabrechnungRepository wochen) {
        super(Vorstellungsabrechnung::id);
        this.wochen = wochen;
    }

    @Override
    public List<VorstellungId> findeImZeitraum(LocalDate von, LocalDate bis) {
        return alle().stream().filter(v -> !Ortszeit.tagVon(v.beginn()).isBefore(von)
                && !Ortszeit.tagVon(v.beginn()).isAfter(bis)).map(Vorstellungsabrechnung::id).toList();
    }

    /** Liefert mehr als die Datenbank: Die Abweichung selbst berechnet der Wochenabschluss. */
    @Override
    public List<VorstellungId> findeSeitAbrechnungGeaenderte() {
        return alle().stream().map(Vorstellungsabrechnung::id).filter(id -> !wochen.findeZuVorstellung(id).isEmpty())
                .toList();
    }
}
