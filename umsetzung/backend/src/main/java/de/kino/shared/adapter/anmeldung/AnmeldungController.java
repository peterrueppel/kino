package de.kino.shared.adapter.anmeldung;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** An- und Abmelden übernimmt Spring Security, siehe {@link AnmeldungKonfiguration}. */
@RestController
@Oeffentlich
class AnmeldungController {

    @GetMapping("/api/anmeldung")
    Anmeldung anmeldungAnzeigen(Authentication wer) {
        return new Anmeldung(wer == null ? null : wer.getName(), Rolle.von(wer));
    }

    /** @param benutzername fehlt, wenn niemand angemeldet ist */
    record Anmeldung(String benutzername, List<Rolle> rollen) {
    }
}
