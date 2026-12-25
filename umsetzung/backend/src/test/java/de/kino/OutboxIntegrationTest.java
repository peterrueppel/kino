package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.programm.application.port.in.SaalUebernehmenCommand;
import de.kino.programm.application.port.in.SaalaenderungenUebernehmen;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
import de.kino.saalverwaltung.api.SaalEingerichtet;
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Outbox in der ganzen Anwendung: Aggregate (JPA) und Vermerke der Outbox (JDBC) teilen eine Transaktion. */
@Timeout(30)
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:outbox;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000", "kino.outbox.wartezeit=300ms"})
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class OutboxIntegrationTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private ScheitertEinmal empfaenger;

    @Test
    void einFehlversuchHinterlaesstNichtsUndWirdImHintergrundWiederholt() throws Exception {
        Http http = new Http(mvc);
        http.sende("/test/reset", "").andExpect(status().isNoContent());

        // Der Aufruf selbst gelingt, obwohl ein Empfänger scheitert.
        http.lege("/api/saalverwaltung/saal", """
                {"name":"Saal 1","gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":10}]}}""");

        long ende = System.currentTimeMillis() + 10_000;
        while (empfaenger.uebernommen.size() < 2 || wartende() > 0) {
            assertThat(System.currentTimeMillis()).as("wird nicht wiederholt").isLessThan(ende);
            Thread.sleep(20);
        }
        // Saal 1 aus dem Kontext Programm und der eine aus dem zweiten Versuch, nicht der aus dem ersten
        http.hole("/api/programm/saele-zur-planung-anzeigen?tag=2027-01-08").andExpect(jsonPath("$.length()").value(2));
        assertThat(jdbc.queryForList("select id from programm_saal", UUID.class))
                .contains(empfaenger.uebernommen.get(1)).doesNotContain(empfaenger.uebernommen.getFirst());
    }

    private int wartende() {
        return jdbc.queryForObject("select count(*) from outbox_zustellung", Integer.class);
    }

    @TestConfiguration
    static class ScheitertEinmal implements Ereignisempfaenger {

        final List<UUID> uebernommen = new CopyOnWriteArrayList<>();
        @Autowired
        private SaalaenderungenUebernehmen saalaenderungen;

        @Override
        public Empfaenge empfaenge() {
            return Empfaenge.fuer("test").von(SaalEingerichtet.class, event -> {
                UUID id = UUID.randomUUID();
                saalaenderungen.saalUebernehmen(new SaalUebernehmenCommand(new SaalId(id), "Versuch",
                        new Saalgroesse(event.gueltigAb(), 1)));
                uebernommen.add(id);
                if (uebernommen.size() == 1) {
                    throw new IllegalStateException("absichtlich");
                }
            });
        }
    }
}
