package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.PayloadApplicationEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Freigabe, Absetzen und Saalumbau zur selben Zeit. */
@Timeout(60)
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:reihenfolge;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000")
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class ReihenfolgeIntegrationTest {

    private static final String PLANUNG = "/api/programm/wochenplanung-anzeigen?tag=2027-01-08";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private Unterbrechung unterbrechung;
    private Http http;
    private String saal;
    private String plan;
    private String vorstellung;
    private volatile boolean eingegriffen;

    @BeforeEach
    void ausgangslage() throws Exception {
        unterbrechung.vorDemCommit = null;
        unterbrechung.vorDemZustellen = null;
        http = new Http(mvc);
        http.sende("/test/reset", "").andExpect(status().isNoContent());
        http.sende("/test/uhr", "{\"jetzt\":\"2027-01-04T11:00:00Z\"}").andExpect(status().isNoContent());
        saal = http.lege("/api/saalverwaltung/saal", """
                {"name":"Saal 1","gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":10}]}}""");
        plan = "/api/programm/wochenplan/" + http.lege("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-07\"}");
        vorstellung = http.ergebnis(plan + "/vorstellung-planen", """
                {"art":"KONZERT","saalId":"%s","beginn":"2027-01-08T19:00:00Z","titel":"Jazzabend","dauer":"PT2H",
                 "kartenpreis":{"betrag":"11.00","waehrung":"EUR"}}""".formatted(saal));
    }

    @Test
    void absetzenWaehrendDerFreigabeBeendetDenVerkaufInAllenKontexten() throws Exception {
        unterbrechung.vorDemZustellen = () -> {
            CompletableFuture<Void> absetzen = nebenher(plan + "/vorstellung-absetzen",
                    "{\"vorstellungId\":\"" + vorstellung + "\"}");
            // Eigener Thread: Hier würde die Abfrage noch in der abgeschlossenen Transaktion der Freigabe lesen.
            CompletableFuture.runAsync(() -> warteBis("KINOMANAGER")).get(10, TimeUnit.SECONDS);
            eingegriffen = true;
            return absetzen;
        };

        http.sende(plan + "/wochenplan-freigeben", "").andExpect(status().isNoContent());
        assertThat(eingegriffen).isTrue();
        unterbrechung.nebenher.get(20, TimeUnit.SECONDS);

        http.hole("/api/kartenverkauf/vorstellung/" + vorstellung + "/belegungsplan-anzeigen").andExpect(status().isOk())
                .andExpect(jsonPath("$.buchbar").value(false));
        String ablauf = http.hole("/api/saalbetrieb/gesamtablaufplan-anzeigen?tag=2027-01-08")
                .andReturn().getResponse().getContentAsString();
        assertThat(ablauf).doesNotContain("Jazzabend");
    }

    @Test
    void umbauWaehrendDerFreigabeSetztDieVorstellungAb() throws Exception {
        unterbrechung.vorDemCommit = () -> {
            CompletableFuture<Void> umbau = nebenher("/api/saalverwaltung/saal/" + saal + "/saal-umbauen", """
                    {"gueltigAb":"2027-01-05","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":5}]}}""");
            // Der Umbau muss auf die Freigabe warten. Käme er vorbei, wäre er in dieser Zeit fertig.
            try {
                umbau.get(1, TimeUnit.SECONDS);
            } catch (TimeoutException erwartet) {
                // weiter mit der Freigabe
            }
            eingegriffen = true;
            return umbau;
        };

        http.sende(plan + "/wochenplan-freigeben", "").andExpect(status().isNoContent());
        assertThat(eingegriffen).isTrue();
        unterbrechung.nebenher.get(20, TimeUnit.SECONDS);

        http.hole(PLANUNG).andExpect(jsonPath("$.eintraege[0].absetzungsgrund").value("SAALUMBAU"));
        http.hole("/api/kartenverkauf/vorstellung/" + vorstellung + "/belegungsplan-anzeigen").andExpect(status().isOk())
                .andExpect(jsonPath("$.buchbar").value(false));
    }

    private CompletableFuture<Void> nebenher(String pfad, String json) {
        CompletableFuture<Void> fertig = new CompletableFuture<>();
        Thread.ofPlatform().start(() -> {
            try {
                http.sende(pfad, json).andExpect(status().isNoContent());
                fertig.complete(null);
            } catch (Exception | AssertionError e) {
                fertig.completeExceptionally(e);
            }
        });
        return fertig;
    }

    private void warteBis(String text) {
        try {
            long ende = System.currentTimeMillis() + 8_000;
            while (!http.hole(PLANUNG).andReturn().getResponse().getContentAsString().contains(text)) {
                assertThat(System.currentTimeMillis()).as("%s erscheint nicht", text).isLessThan(ende);
                Thread.sleep(20);
            }
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    interface Eingriff {
        CompletableFuture<Void> ausfuehren() throws Exception;
    }

    /** Führt mitten in der Freigabe etwas anderes aus. */
    @TestConfiguration
    @Order(Ordered.HIGHEST_PRECEDENCE)
    static class Unterbrechung implements Ereignisempfaenger {

        Eingriff vorDemCommit;
        Eingriff vorDemZustellen;
        CompletableFuture<Void> nebenher;

        /** Der Wochenplan ist gespeichert, die Transaktion läuft noch. */
        @EventListener
        void gespeichert(PayloadApplicationEvent<?> event) throws Exception {
            if (vorDemCommit != null && event.getPayload().getClass().getSimpleName().equals("Uebermittlung")) {
                nebenher = vorDemCommit.ausfuehren();
            }
        }

        /** Die Freigabe ist in der Datenbank, aber noch bei keinem anderen Kontext angekommen. */
        @Override
        public Empfaenge empfaenge() {
            return Empfaenge.fuer("test").von(WochenplanFreigegeben.class, event -> {
                if (vorDemZustellen != null) {
                    try {
                        nebenher = vorDemZustellen.ausfuehren();
                    } catch (Exception e) {
                        throw new IllegalStateException(e);
                    }
                }
            });
        }
    }
}
