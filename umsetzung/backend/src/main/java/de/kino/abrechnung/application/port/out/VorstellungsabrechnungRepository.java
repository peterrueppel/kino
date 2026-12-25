package de.kino.abrechnung.application.port.out;

import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface VorstellungsabrechnungRepository {

    /** In einem Command bleibt die Abrechnung gesperrt, damit gleichzeitige Verkäufe sich nicht überschreiben. */
    Optional<Vorstellungsabrechnung> finde(VorstellungId id);

    void speichere(Vorstellungsabrechnung abrechnung);

    /** Vorstellungen, die von einschließlich {@code von} bis einschließlich {@code bis} beginnen. */
    List<VorstellungId> findeImZeitraum(LocalDate von, LocalDate bis);

    /** Schon abgerechnete Vorstellungen, deren Stand von der Summe ihrer Positionen abweicht. */
    List<VorstellungId> findeSeitAbrechnungGeaenderte();
}
