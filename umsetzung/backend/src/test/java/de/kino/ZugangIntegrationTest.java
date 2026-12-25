package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Oeffentlich;
import de.kino.shared.adapter.anmeldung.Rolle;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import org.yaml.snakeyaml.Yaml;

/** Anmeldung und Rollen laut konzeption/ux/anmeldung/ux.md. */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:zugang;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class ZugangIntegrationTest {

    private static final String SAELE = "/api/saalverwaltung/saele-anzeigen";
    private static final String KASSE = "/api/kartenverkauf/vorstellungen-zum-verkauf-anzeigen?tag=2027-01-08";

    @Autowired
    private MockMvc mvc;
    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping aufrufe;

    /** Kommt eine Operation dazu oder ändert sich ein Akteur, fällt ein vergessener Zugang hier auf. */
    @Test
    void derZugangEntsprichtDenAkteurenImModell() throws IOException {
        Map<String, Set<Rolle>> imModell = rollenJePortLautModell();
        Map<String, Set<Rolle>> imCode = new TreeMap<>();
        aufrufe.getHandlerMethods().forEach((pfad, methode) -> {
            Class<?> controller = methode.getBeanType();
            String port = controller.getSimpleName().replace("Controller", "");
            if (imModell.containsKey(port)) {
                ErlaubtFuer erlaubt = controller.getAnnotation(ErlaubtFuer.class);
                assertThat(erlaubt == null).as(port).isEqualTo(controller.isAnnotationPresent(Oeffentlich.class));
                imCode.put(port, erlaubt == null ? Set.of() : Set.of(erlaubt.value()));
            } else {
                assertThat(pfad.toString()).containsAnyOf("/test/", "/error", "/api/anmeldung");
            }
        });
        assertThat(imCode).isEqualTo(imModell);
    }

    /** Leer heißt: ohne Anmeldung. Der Tagesablauf ist für das ganze Personal, eine eigene Rolle gibt es dafür nicht. */
    @SuppressWarnings("unchecked")
    private static Map<String, Set<Rolle>> rollenJePortLautModell() throws IOException {
        Map<String, Set<Rolle>> rollen = new TreeMap<>();
        try (Stream<Path> modelle = Files.walk(Path.of("../../konzeption/domain/contexts"))) {
            for (Path modell : modelle.filter(p -> p.endsWith("model.yaml")).toList()) {
                Map<String, Object> inhalt = new Yaml().load(Files.readString(modell));
                var ports = (Map<String, List<Map<String, Object>>>) inhalt.get("ports");
                for (Map<String, Object> port : ports.get("driving")) {
                    String akteur = (String) port.get("actor");
                    if (!akteur.equals("system")) {
                        rollen.put((String) port.get("name"), akteur.contains("Kinobesucher") ? Set.of()
                                : akteur.equals("Betriebsmitarbeiter") ? EnumSet.allOf(Rolle.class)
                                : Set.of(Rolle.valueOf(akteur.toUpperCase())));
                    }
                }
            }
        }
        assertThat(rollen).hasSize(8);
        return rollen;
    }

    @Test
    void ohneAnmeldungOderMitFalscherRolleIstGesperrt() throws Exception {
        mvc.perform(get(SAELE)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.type").value("urn:problem:anmeldung:anmeldung-erforderlich"));
        mvc.perform(get(SAELE).with(Personal.mit(Rolle.KINOMANAGER))).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.type").value("urn:problem:anmeldung:nicht-erlaubt"));
        mvc.perform(get(SAELE).with(Personal.mit(Rolle.EINLASSER, Rolle.KINOADMIN))).andExpect(status().isOk());
        mvc.perform(get("/api/programm/wochenplan-anzeigen?tag=2027-01-08"))
                .andExpect(jsonPath("$.type").value("urn:problem:programm:wochenplan-unbekannt"));
    }

    @Test
    void dieKasseIstDemKassenmitarbeiterVorbehalten() throws Exception {
        mvc.perform(get(KASSE)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/kartenverkauf/vorstellungsauslastung-anzeigen?ersterTag=2027-01-07"))
                .andExpect(status().isOk());
        mvc.perform(get(KASSE).with(Personal.mit(Rolle.KASSENMITARBEITER))).andExpect(status().isOk());

        String kauf = """
                {"reservierungId":"%1$s","vertriebsweg":"%2$s","zahlungsart":"UNBAR"}""";
        String rueckgabe = """
                {"auftragsnummer":"a","kartennummern":["k"],"vertriebsweg":"%2$s"}""";
        for (String[] aufruf : new String[][] {{"kauf-abschliessen", kauf}, {"kinokarten-zurueckgeben", rueckgabe}}) {
            verkauf(aufruf, "KASSE", false).andExpect(status().isUnauthorized());
            // Die Vorstellung gibt es nicht: So weit kommt nur, wer darf.
            verkauf(aufruf, "ONLINE", false).andExpect(status().isNotFound());
            verkauf(aufruf, "KASSE", true).andExpect(status().isNotFound());
        }
    }

    private ResultActions verkauf(String[] aufruf, String vertriebsweg, boolean angemeldet) throws Exception {
        String id = "00000000-0000-0000-0000-000000000001";
        return mvc.perform(post("/api/kartenverkauf/vorstellung/" + id + "/" + aufruf[0])
                .with(angemeldet ? Personal.mit(Rolle.KASSENMITARBEITER) : csrf())
                .contentType(MediaType.APPLICATION_JSON).content(aufruf[1].formatted(id, vertriebsweg)));
    }

    @Test
    void anmeldenUndAbmelden() throws Exception {
        MockHttpSession vorher = new MockHttpSession();
        MockHttpSession sitzung = (MockHttpSession) melde("Kasse", "kino-test", vorher)
                .andExpect(status().isNoContent()).andReturn().getRequest().getSession(false);
        mvc.perform(get("/api/anmeldung").session(sitzung)).andExpect(jsonPath("$.benutzername").value("kasse"))
                .andExpect(jsonPath("$.rollen.length()").value(1))
                .andExpect(jsonPath("$.rollen[0]").value("KASSENMITARBEITER"));
        mvc.perform(get(KASSE).session(sitzung)).andExpect(status().isOk());

        mvc.perform(post("/api/abmeldung").session(sitzung).with(csrf())).andExpect(status().isNoContent());
        assertThat(sitzung.isInvalid()).isTrue();
        mvc.perform(get("/api/anmeldung")).andExpect(status().isOk())
                .andExpect(jsonPath("$.benutzername").doesNotExist()).andExpect(jsonPath("$.rollen").isEmpty());
    }

    @Test
    void falscheAngabenVerratenNichtObEsDenBenutzerGibt() throws Exception {
        for (String name : List.of("einlass", "niemand")) {
            melde(name, "falsch", new MockHttpSession()).andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.type").value("urn:problem:anmeldung:falsche-angaben"));
        }
    }

    @Test
    void ohneTokenGegenUntergeschobeneAnfragenGehtNichts() throws Exception {
        mvc.perform(post("/api/anmeldung").param("benutzername", "kasse").param("passwort", "kino-test"))
                .andExpect(status().isForbidden());
    }

    @Test
    void esGibtKeineErzeugteAnmeldeseite() throws Exception {
        mvc.perform(get("/login")).andExpect(status().isNotFound());
    }

    private ResultActions melde(String name, String passwort, MockHttpSession sitzung) throws Exception {
        return mvc.perform(post("/api/anmeldung").session(sitzung).with(csrf())
                .param("benutzername", name).param("passwort", passwort));
    }
}
