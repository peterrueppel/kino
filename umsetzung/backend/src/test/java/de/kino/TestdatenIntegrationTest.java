package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.programm.adapter.in.test.ProgrammTestdatenController;
import de.kino.shared.adapter.test.TestdatenController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Die Zugänge für Systemtests gibt es nur im Profil e2e. */
class TestdatenIntegrationTest {

    private static final String FILM = """
            {"titel":"Pulp Fiction","laufzeit":"PT154M","altersfreigabe":"FSK16",
             "verleihvorgaben":["mindestens zwei Wochen im größten Saal"],
             "werbung":[{"titel":"Limonade","dauer":"PT16M"}]}""";

    @Nested
    @SpringBootTest
    @AutoConfigureMockMvc
    class OhneProfil {

        @Autowired
        private MockMvc mvc;

        @Autowired
        private ApplicationContext kontext;

        @Test
        void testdatenSindNichtErreichbar() throws Exception {
            mvc.perform(post("/test/programm/film").contentType(MediaType.APPLICATION_JSON).content(FILM))
                    .andExpect(status().isNotFound());
            mvc.perform(post("/test/reset")).andExpect(status().isNotFound());

            assertThat(kontext.getBeanProvider(ProgrammTestdatenController.class).getIfAvailable()).isNull();
            assertThat(kontext.getBeanProvider(TestdatenController.class).getIfAvailable()).isNull();
        }
    }

    @Nested
    @SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:testdaten;DB_CLOSE_DELAY=-1")
    @AutoConfigureMockMvc
    @ActiveProfiles("e2e")
    class ImProfilE2e {

        @Autowired
        private MockMvc mvc;

        @BeforeEach
        void leereBestand() throws Exception {
            mvc.perform(post("/test/reset")).andExpect(status().isNoContent());
        }

        @Test
        void filmMitVerleihvorgabenUndWerbungWirdAngelegtUndAngezeigt() throws Exception {
            lege(FILM).andExpect(status().isCreated()).andExpect(jsonPath("$.id").isNotEmpty());

            mvc.perform(get("/api/programm/filme-zur-planung-anzeigen"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(1))
                    .andExpect(jsonPath("$[0].dauerAlsFilmvorstellung").value("PT3H"))
                    .andExpect(jsonPath("$[0].verleihvorgaben[0]").value("mindestens zwei Wochen im größten Saal"))
                    .andExpect(jsonPath("$[0].werbung[0].titel").value("Limonade"))
                    .andExpect(jsonPath("$[0].werbung[0].dauer").value("PT16M"));
        }

        @Test
        void verleihvorgabenUndWerbungDuerfenFehlen() throws Exception {
            lege("""
                    {"titel":"Casablanca","laufzeit":"PT102M","altersfreigabe":"FSK6"}""")
                    .andExpect(status().isCreated());

            mvc.perform(get("/api/programm/filme-zur-planung-anzeigen"))
                    .andExpect(jsonPath("$[0].werbung").isEmpty())
                    .andExpect(jsonPath("$[0].verleihvorgaben").isEmpty())
                    .andExpect(jsonPath("$[0].dauerAlsFilmvorstellung").value("PT1H52M"));
        }

        @Test
        void ungueltigeTestdatenWerdenAbgelehnt() throws Exception {
            lege("""
                    {"titel":" ","laufzeit":"PT102M","altersfreigabe":"FSK6"}""")
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.type").value("urn:problem:programm:filmtitel-fehlt"));

            mvc.perform(get("/api/programm/filme-zur-planung-anzeigen")).andExpect(content().json("[]"));
        }

        private ResultActions lege(String film) throws Exception {
            return mvc.perform(post("/test/programm/film").contentType(MediaType.APPLICATION_JSON).content(film));
        }
    }
}
