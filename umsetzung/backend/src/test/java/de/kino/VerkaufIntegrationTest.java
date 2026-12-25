package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Vom freigegebenen Wochenplan über Verkauf und Einlass bis zur Buchhaltung, über alle fünf Kontexte. */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:verkauf;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000")
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class VerkaufIntegrationTest {

    private static final String AUSLASTUNG = "/api/abrechnung/auslastung-anzeigen?von=2027-01-07&bis=2027-01-13";
    private static final String KASSE = "/api/kartenverkauf/vorstellungen-zum-verkauf-anzeigen?tag=";

    @TempDir
    static Path buchhaltung;

    @Autowired
    private MockMvc mvc;
    private Http http;
    private String saal;
    private String plan;
    private String vorstellung;
    private String verkauf;

    @DynamicPropertySource
    static void verzeichnis(DynamicPropertyRegistry registry) {
        registry.add("kino.buchhaltung.verzeichnis", buchhaltung::toString);
    }

    @BeforeEach
    void ausgangslage() throws Exception {
        http = new Http(mvc);
        http.sende("/test/reset", "").andExpect(status().isNoContent());
        stelleUhr("2027-01-04T11:00:00Z");
        bezahlsystem(false);
        saal = http.lege("/api/saalverwaltung/saal", """
                {"name":"Saal 1","gueltigAb":"2027-01-01",
                 "saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":5},{"bezeichnung":"2","anzahlPlaetze":5}]}}""");
        String film = http.lege("/api/programm/film", """
                {"titel":"=Pulp; Fiction","laufzeit":"PT154M","altersfreigabe":"FSK16"}""");
        http.sende("/api/programm/film/" + film + "/werbung-zuordnen", """
                {"werbung":[{"titel":"Limonade","dauer":"PT16M"}]}""").andExpect(status().isNoContent());
        plan = "/api/programm/wochenplan/" + http.lege("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-07\"}");
        vorstellung = http.ergebnis(plan + "/vorstellung-planen", """
                {"art":"FILMVORSTELLUNG","saalId":"%s","beginn":"2027-01-08T19:00:00Z","filmId":"%s",
                 "kartenpreis":{"betrag":"11.00","waehrung":"EUR"}}""".formatted(saal, film));
        http.ergebnis(plan + "/vorstellung-planen", """
                {"art":"FIRMENVERANSTALTUNG","saalId":"%s","beginn":"2027-01-09T19:00:00Z",
                 "titel":"Firmenfeier","dauer":"PT2H"}""".formatted(saal));
        http.sende(plan + "/wochenplan-freigeben", "").andExpect(status().isNoContent());
        verkauf = "/api/kartenverkauf/vorstellung/" + vorstellung;
    }

    @Test
    void verkaufEinlassRueckgabeUndAbrechnung() throws Exception {
        http.hole(verkauf + "/belegungsplan-anzeigen").andExpect(status().isOk())
                .andExpect(jsonPath("$.buchbar").value(true))
                .andExpect(jsonPath("$.kartenpreis.betrag").value("11.00"))
                .andExpect(jsonPath("$.plaetze.length()").value(10))
                .andExpect(jsonPath("$.plaetze[0].sitzplatz.reihe").value("1"));
        http.hole(verkauf + "/plaetze-vorschlagen?anzahl=2").andExpect(jsonPath("$[0].reihe").value("2"));

        String auftrag = kaufe(reserviere(1, 2), "ONLINE", "UNBAR", "besuch@example.org");
        String erste = kartennummer(auftrag, 0);
        String zweite = kartennummer(auftrag, 1);
        http.hole(verkauf + "/belegungsplan-anzeigen")
                .andExpect(jsonPath("$.plaetze[5].status").value("VERKAUFT"));

        http.hole(KASSE + "2027-01-08").andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].vorstellungId").value(vorstellung))
                .andExpect(jsonPath("$[0].saalName").value("Saal 1"))
                .andExpect(jsonPath("$[0].altersfreigabe").value("FSK16"))
                .andExpect(jsonPath("$[0].kartenpreis.betrag").value("11.00"))
                .andExpect(jsonPath("$[0].buchbar").value(true))
                .andExpect(jsonPath("$[0].auslastungProzent").value(20));
        http.hole("/api/kartenverkauf/vorstellungsauslastung-anzeigen?ersterTag=2027-01-07").andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].length()").value(2))
                .andExpect(jsonPath("$[0].vorstellungId").value(vorstellung))
                .andExpect(jsonPath("$[0].auslastungProzent").value(20));
        // Eine geschlossene Veranstaltung wird nicht verkauft.
        http.hole(KASSE + "2027-01-09").andExpect(jsonPath("$.length()").value(0));

        gibZurueck(auftrag, erste).andExpect(status().isNoContent());
        entwerte(erste).andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:saalbetrieb:kinokarte-gesperrt"));
        entwerte(zweite).andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:saalbetrieb:kein-einlass"));
        stelleUhr("2027-01-08T18:30:00Z");
        http.hole("/api/saalbetrieb/einlass-anzeigen").andExpect(status().isOk())
                .andExpect(jsonPath("$[0].vorstellungId").value(vorstellung))
                .andExpect(jsonPath("$[0].saalName").value("Saal 1"))
                .andExpect(jsonPath("$[0].beginn").value("2027-01-08T18:00:00Z"))
                .andExpect(jsonPath("$[0].ende").value("2027-01-08T19:56:00Z"));
        entwerte(zweite).andExpect(status().isNoContent());
        entwerte(zweite).andExpect(jsonPath("$.type").value("urn:problem:saalbetrieb:kinokarte-bereits-entwertet"));

        http.hole("/api/saalbetrieb/tagesablaufplan-anzeigen?tag=2027-01-08&saalId=" + saal)
                .andExpect(jsonPath("$.ablaufpunkte.length()").value(3))
                .andExpect(jsonPath("$.ablaufpunkte[2].beginn").value("2027-01-08T19:26:00Z"));
        http.hole("/api/saalbetrieb/gesamtablaufplan-anzeigen?tag=2027-01-09")
                .andExpect(jsonPath("$.saele[0].ablaufpunkte[0].sonderveranstaltung").value(true));

        http.hole(AUSLASTUNG)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].verkaufteKinokarten").value(1))
                .andExpect(jsonPath("$[0].auslastungProzent").value("10.0"))
                .andExpect(jsonPath("$[0].abgesetzt").value(false));
        stelleUhr("2027-01-14T08:00:00Z");
        http.lege("/api/abrechnung/wochenabrechnung", "{\"ersterTag\":\"2027-01-07\"}");
        http.sende("/api/abrechnung/wochenabrechnung", "{\"ersterTag\":\"2027-01-07\"}").andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:abrechnung:kinowoche-bereits-abgerechnet"));
        assertThat(Files.readString(buchhaltung.resolve("wochenabrechnung-2027-01-07.csv")).lines().toList())
                .hasSize(2).last().asString()
                .isEqualTo(vorstellung + ";\"'=Pulp; Fiction\";2027-01-08T20:00;1;11,00;EUR");
    }

    @Test
    void absetzenErstattetUnbarBezahlteKinokarten() throws Exception {
        String unbar = kaufe(reserviere(1), "ONLINE", "UNBAR", "besuch@example.org");
        String bar = kaufe(reserviere(2), "KASSE", "BAR", null);

        http.sende(plan + "/vorstellung-absetzen", "{\"vorstellungId\":\"" + vorstellung + "\"}")
                .andExpect(status().isNoContent());

        http.hole(verkauf + "/belegungsplan-anzeigen").andExpect(jsonPath("$.buchbar").value(false));
        kinokarten(unbar).andExpect(jsonPath("$[0].status").value("ZURUECKGEGEBEN"));
        kinokarten(bar).andExpect(jsonPath("$[0].status").value("GUELTIG"));
        http.hole(AUSLASTUNG).andExpect(jsonPath("$[0].verkaufteKinokarten").value(1));
        gibZurueck(bar, kartennummer(bar, 0))
                .andExpect(jsonPath("$.type").value("urn:problem:kartenverkauf:barerstattung-nur-an-der-kasse"));
        nimmAnDerKasseZurueck(bar).andExpect(status().isNoContent());
        http.hole(AUSLASTUNG).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].verkaufteKinokarten").value(0))
                .andExpect(jsonPath("$[0].einnahmen.betrag").value("0.00"))
                .andExpect(jsonPath("$[0].abgesetzt").value(true));
    }

    @Test
    void jedeSpaeteRueckgabeWirdGenauEinmalAbgezogen() throws Exception {
        List<String> auftraege = new ArrayList<>();
        for (int nummer = 1; nummer <= 5; nummer++) {
            auftraege.add(kaufe(reserviere(nummer), "KASSE", "BAR", null));
        }
        http.sende(plan + "/vorstellung-absetzen", "{\"vorstellungId\":\"" + vorstellung + "\"}")
                .andExpect(status().isNoContent());
        stelleUhr("2027-06-01T08:00:00Z");
        rechneAb(LocalDate.parse("2027-01-07"));

        LocalDate woche = LocalDate.parse("2027-01-14");
        List<String> abzuege = new ArrayList<>();
        for (String auftrag : auftraege) {
            nimmAnDerKasseZurueck(auftrag).andExpect(status().isNoContent());
            LocalDate eine = woche;
            LocalDate andere = woche.plusWeeks(1);
            try (var pool = Executors.newFixedThreadPool(2)) {
                List<Callable<String>> beide = List.of(() -> rechneAb(eine), () -> rechneAb(andere));
                for (Future<String> abrechnung : pool.invokeAll(beide)) {
                    abrechnung.get();
                }
            }
            abzuege.addAll(positionen(eine));
            abzuege.addAll(positionen(andere));
            woche = woche.plusWeeks(2);
        }

        assertThat(positionen(LocalDate.parse("2027-01-07"))).singleElement().asString().endsWith(";5;55,00;EUR");
        assertThat(abzuege).hasSize(5).allMatch(zeile -> zeile.startsWith(vorstellung) && zeile.endsWith(";-1;-11,00;EUR"));
    }

    private String rechneAb(LocalDate ersterTag) throws Exception {
        return http.lege("/api/abrechnung/wochenabrechnung", "{\"ersterTag\":\"" + ersterTag + "\"}");
    }

    private static List<String> positionen(LocalDate ersterTag) throws Exception {
        return Files.readAllLines(buchhaltung.resolve("wochenabrechnung-" + ersterTag + ".csv")).stream().skip(1).toList();
    }

    @Test
    void einPlatzWirdAuchGleichzeitigNurEinmalVergeben() throws Exception {
        List<Callable<Integer>> versuche = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            versuche.add(() -> http.sende(verkauf + "/sitzplaetze-reservieren", plaetze(1))
                    .andReturn().getResponse().getStatus());
        }
        List<Integer> antworten = new ArrayList<>();
        try (var pool = Executors.newFixedThreadPool(8)) {
            for (Future<Integer> antwort : pool.invokeAll(versuche)) {
                antworten.add(antwort.get());
            }
        }
        assertThat(antworten).containsOnlyOnce(200).filteredOn(a -> a != 200).hasSize(7).containsOnly(409);
    }

    @Test
    void fehlerLautVertrag() throws Exception {
        String reservierung = reserviere(1);
        bezahlsystem(true);
        kaufversuch(reservierung, "\"besuch@example.org\"").andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:kartenverkauf:zahlung-abgelehnt"));
        bezahlsystem(false);
        kaufversuch(reservierung, "\"ungültig\"").andExpect(status().isBadRequest());
        kaufversuch(reservierung, "null")
                .andExpect(jsonPath("$.type").value("urn:problem:kartenverkauf:email-fehlt"));
        http.sende(verkauf + "/kauf-abbrechen", "{\"reservierungId\":\"" + reservierung + "\"}")
                .andExpect(status().isNoContent());
        http.hole("/api/kartenverkauf/vorstellung/" + saal + "/belegungsplan-anzeigen").andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:kartenverkauf:vorstellung-unbekannt"));
        http.hole(verkauf + "/plaetze-vorschlagen?anzahl=11").andExpect(status().isBadRequest());
        http.hole("/api/abrechnung/auslastung-anzeigen?von=2027-01-07&bis=2027-01-01").andExpect(status().isBadRequest());
    }

    private void stelleUhr(String jetzt) throws Exception {
        http.sende("/test/uhr", "{\"jetzt\":\"" + jetzt + "\"}").andExpect(status().isNoContent());
    }

    private void bezahlsystem(boolean lehntAb) throws Exception {
        http.sende("/test/bezahlsystem", "{\"lehntAb\":" + lehntAb + "}").andExpect(status().isNoContent());
    }

    private static String plaetze(int... nummern) {
        List<String> plaetze = new ArrayList<>();
        for (int nummer : nummern) {
            plaetze.add("{\"reihe\":\"2\",\"nummer\":" + nummer + "}");
        }
        return "{\"sitzplaetze\":[" + String.join(",", plaetze) + "]}";
    }

    private String reserviere(int... nummern) throws Exception {
        String antwort = http.sende(verkauf + "/sitzplaetze-reservieren", plaetze(nummern)).andExpect(status().isOk())
                .andExpect(jsonPath("$.result.gueltigBis").exists()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(antwort, "$.result.reservierungId");
    }

    private String kaufe(String reservierung, String vertriebsweg, String zahlungsart, String email) throws Exception {
        return http.ergebnis(verkauf + "/kauf-abschliessen", """
                {"reservierungId":"%s","vertriebsweg":"%s","zahlungsart":"%s"%s}""".formatted(reservierung, vertriebsweg,
                zahlungsart, email == null ? "" : ",\"email\":{\"adresse\":\"" + email + "\"}"));
    }

    private ResultActions kaufversuch(String reservierung, String email)
            throws Exception {
        return http.sende(verkauf + "/kauf-abschliessen", """
                {"reservierungId":"%s","vertriebsweg":"ONLINE","zahlungsart":"UNBAR","email":%s}""".formatted(reservierung,
                "null".equals(email) ? "null" : "{\"adresse\":" + email + "}"));
    }

    private ResultActions kinokarten(String auftrag) throws Exception {
        return http.hole("/api/kartenverkauf/kinokarten-anzeigen?auftragsnummer=" + auftrag).andExpect(status().isOk());
    }

    private String kartennummer(String auftrag, int index) throws Exception {
        return JsonPath.read(kinokarten(auftrag).andReturn().getResponse().getContentAsString(),
                "$[" + index + "].kartennummer");
    }

    private ResultActions gibZurueck(String auftrag, String kartennummer)
            throws Exception {
        return http.sende(verkauf + "/kinokarten-zurueckgeben", """
                {"auftragsnummer":"%s","kartennummern":["%s"],"vertriebsweg":"ONLINE"}""".formatted(auftrag, kartennummer));
    }

    private ResultActions nimmAnDerKasseZurueck(String auftrag) throws Exception {
        return http.sende(verkauf + "/kinokarten-zurueckgeben", """
                {"auftragsnummer":"%s","kartennummern":["%s"],"vertriebsweg":"KASSE"}"""
                .formatted(auftrag, kartennummer(auftrag, 0)));
    }

    private ResultActions entwerte(String kartennummer) throws Exception {
        return http.sende("/api/saalbetrieb/kinokarte/" + kartennummer + "/kinokarte-entwerten",
                "{\"vorstellungId\":\"" + vorstellung + "\"}");
    }
}
