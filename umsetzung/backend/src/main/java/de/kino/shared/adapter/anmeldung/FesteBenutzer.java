package de.kino.shared.adapter.anmeldung;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Benutzer aus der Konfiguration, bis ein Anmeldedienst sie ersetzt.
 *
 * @param benutzer leer, solange nichts eingestellt ist. Dann kann sich niemand anmelden
 */
@ConfigurationProperties("kino.anmeldung")
record FesteBenutzer(@DefaultValue List<Benutzer> benutzer) {

    /** @param passwort mit Verfahren davor, z. B. {bcrypt}$2a$10$... */
    record Benutzer(String name, String passwort, List<Rolle> rollen) {

        @Override
        public String toString() {
            return name + " " + rollen;
        }
    }
}
