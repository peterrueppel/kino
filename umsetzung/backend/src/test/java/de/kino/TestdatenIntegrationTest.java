package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Instant;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Die Zugänge für Systemtests gibt es nur im Profil e2e. */
class TestdatenIntegrationTest {

    @Nested
    @SpringBootTest
    @AutoConfigureMockMvc
    class OhneProfil {

        @Autowired
        private MockMvc mvc;

        @Test
        void testzugaengeSindNichtErreichbar() throws Exception {
            mvc.perform(post("/test/reset")).andExpect(status().isNotFound());
            mvc.perform(post("/test/uhr").contentType(MediaType.APPLICATION_JSON).content("{}"))
                    .andExpect(status().isNotFound());
        }
    }

    @Nested
    @SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:testdaten;DB_CLOSE_DELAY=-1")
    @AutoConfigureMockMvc
    @ActiveProfiles("e2e")
    class ImProfilE2e {

        @Autowired
        private MockMvc mvc;

        @Autowired
        private Clock uhr;

        @Test
        void resetLeertDenBestand() throws Exception {
            mvc.perform(post("/api/programm/film").with(Personal.mitAllenRollen()).contentType(MediaType.APPLICATION_JSON).content("""
                    {"titel":"Casablanca","laufzeit":"PT102M","altersfreigabe":"FSK6"}"""))
                    .andExpect(status().isCreated());

            mvc.perform(post("/test/reset")).andExpect(status().isNoContent());

            mvc.perform(get("/api/programm/filme-zur-planung-anzeigen").with(Personal.mitAllenRollen())).andExpect(content().json("[]"));
        }

        @Test
        void dieUhrLaesstSichStellen() throws Exception {
            stelle("{\"jetzt\":\"2027-01-04T11:00:00Z\"}");
            assertThat(uhr.instant()).isEqualTo(Instant.parse("2027-01-04T11:00:00Z"));

            stelle("{}");
            assertThat(uhr.instant()).isNotEqualTo(Instant.parse("2027-01-04T11:00:00Z"));
        }

        private void stelle(String zeitpunkt) throws Exception {
            mvc.perform(post("/test/uhr").contentType(MediaType.APPLICATION_JSON).content(zeitpunkt))
                    .andExpect(status().isNoContent());
        }
    }
}
