package de.kino.shared.adapter.anmeldung;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

/** Akteure aus dem Modell, die sich anmelden. Ein Benutzer kann mehrere Rollen haben. */
public enum Rolle {
    KINOMANAGER, KINOADMIN, KASSENMITARBEITER, EINLASSER;

    private static final String PRAEFIX = "ROLE_";

    String berechtigung() {
        return PRAEFIX + name();
    }

    static List<Rolle> von(Authentication anmeldung) {
        List<String> berechtigungen = anmeldung == null ? List.of()
                : anmeldung.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
        return List.of(values()).stream().filter(rolle -> berechtigungen.contains(rolle.berechtigung())).toList();
    }
}
