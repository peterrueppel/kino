package de.kino;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import de.kino.shared.adapter.anmeldung.Rolle;
import java.util.List;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/** Meldet Aufrufe in Tests an. */
public final class Personal {

    private Personal() {
    }

    /** Für Tests, in denen es nicht um den Zugang geht. */
    public static RequestPostProcessor mitAllenRollen() {
        return mit(Rolle.values());
    }

    public static RequestPostProcessor mit(Rolle... rollen) {
        String[] namen = List.of(rollen).stream().map(Rolle::name).toArray(String[]::new);
        return anfrage -> csrf().postProcessRequest(user("test").roles(namen).postProcessRequest(anfrage));
    }
}
