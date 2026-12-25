package de.kino.saalbetrieb.application.port.out;

import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import java.util.Optional;

public interface KinokarteRepository {

    /** In einem Command bleibt die Kinokarte gesperrt, damit zwei gleichzeitige Scans nicht beide gelingen. */
    Optional<Kinokarte> finde(Kartennummer id);

    void speichere(Kinokarte kinokarte);
}
