package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Zwei Änderungen im selben Augenblick, oft genug wiederholt, dass sie sich ohne Absicherung in die Quere kommen. */
@Timeout(60)
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:gleichzeitigkeit;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000")
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class GleichzeitigkeitIntegrationTest {

    private static final int RUNDEN = 20;

    @Autowired
    private MockMvc mvc;
    private Http http;
    private String saal;

    @BeforeEach
    void ausgangslage() throws Exception {
        http = new Http(mvc);
        http.sende("/test/reset", "").andExpect(status().isNoContent());
        http.sende("/test/uhr", "{\"jetzt\":\"2027-01-04T11:00:00Z\"}").andExpect(status().isNoContent());
        saal = http.lege("/api/saalverwaltung/saal", """
                {"name":"Saal 1","gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":10}]}}""");
    }

    @Test
    void benachbarteWochenplaeneVerklemmenSichNicht() throws Exception {
        String diese = http.lege("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-07\"}");
        String folgende = http.lege("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-14\"}");

        for (int runde = 0; runde < RUNDEN; runde++) {
            String uhrzeit = "T%02d:%02d:00Z".formatted(runde, 0);
            gleichzeitig(() -> plane(diese, "2027-01-08" + uhrzeit), () -> plane(folgende, "2027-01-15" + uhrzeit));
        }

        http.hole("/api/programm/wochenplanung-anzeigen?tag=2027-01-08")
                .andExpect(jsonPath("$.eintraege.length()").value(RUNDEN));
        http.hole("/api/programm/wochenplanung-anzeigen?tag=2027-01-15")
                .andExpect(jsonPath("$.eintraege.length()").value(RUNDEN));
    }

    @Test
    void gleichzeitigeUmbautenBleibenBeideErhalten() throws Exception {
        for (int tag = 1; tag <= RUNDEN; tag += 2) {
            String erster = "2027-03-%02d".formatted(tag);
            String zweiter = "2027-03-%02d".formatted(tag + 1);
            gleichzeitig(() -> baueUm(erster), () -> baueUm(zweiter));
        }

        http.hole("/api/saalverwaltung/saele-anzeigen")
                .andExpect(jsonPath("$[0].bestuhlungen.length()").value(RUNDEN + 1));
    }

    @Test
    void gleichzeitigEntstehtJederSaalnameNurEinmal() throws Exception {
        for (int nummer = 2; nummer <= RUNDEN; nummer++) {
            String name = "Saal " + nummer;
            gleichzeitig(() -> richteEin(name), () -> richteEin(name));
        }

        http.hole("/api/saalverwaltung/saele-anzeigen").andExpect(jsonPath("$.length()").value(RUNDEN));
    }

    private Object richteEin(String name) throws Exception {
        int antwort = http.sende("/api/saalverwaltung/saal", """
                {"name":"%s","gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":5}]}}"""
                .formatted(name)).andReturn().getResponse().getStatus();
        assertThat(antwort).isIn(201, 409);
        return antwort;
    }

    private Object plane(String plan, String beginn) throws Exception {
        return http.ergebnis("/api/programm/wochenplan/" + plan + "/vorstellung-planen", """
                {"art":"KONZERT","saalId":"%s","beginn":"%s","titel":"Jazzabend","dauer":"PT30M",
                 "kartenpreis":{"betrag":"11.00","waehrung":"EUR"}}""".formatted(saal, beginn));
    }

    private Object baueUm(String gueltigAb) throws Exception {
        return http.sende("/api/saalverwaltung/saal/" + saal + "/saal-umbauen", """
                {"gueltigAb":"%s","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":5}]}}""".formatted(gueltigAb))
                .andExpect(status().isNoContent());
    }

    private static void gleichzeitig(Callable<Object> eines, Callable<Object> anderes) throws Exception {
        CyclicBarrier start = new CyclicBarrier(2);
        try (ExecutorService threads = Executors.newFixedThreadPool(2)) {
            List<Future<Object>> laufende = List.of(eines, anderes).stream()
                    .map(aufruf -> threads.submit(() -> {
                        start.await();
                        return aufruf.call();
                    }))
                    .toList();
            for (Future<Object> aufruf : laufende) {
                assertThat(aufruf.get(20, TimeUnit.SECONDS)).isNotNull();
            }
        }
    }
}
