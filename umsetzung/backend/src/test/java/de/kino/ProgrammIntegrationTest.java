package de.kino;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Saalverwaltung und Programm zusammen: API-Vertrag, Datenbank und die Events zwischen den Kontexten. */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:programm;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("e2e")
class ProgrammIntegrationTest {

    private static final String PLANUNG = "/api/programm/wochenplanung-anzeigen?tag=2027-01-09";

    @Autowired
    private MockMvc mvc;
    private Http http;
    private String saal;
    private String film;
    private String plan;

    @BeforeEach
    void ausgangslage() throws Exception {
        http = new Http(mvc);
        http.sende("/test/reset", "").andExpect(status().isNoContent());
        http.sende("/test/uhr", "{\"jetzt\":\"2027-01-04T11:00:00Z\"}").andExpect(status().isNoContent());
        saal = http.lege("/api/saalverwaltung/saal", """
                {"name":"Saal 1","gueltigAb":"2027-01-01",
                 "saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":120},{"bezeichnung":"2","anzahlPlaetze":80}]}}""");
        film = http.lege("/api/programm/film", """
                {"titel":"Pulp Fiction","laufzeit":"PT154M","altersfreigabe":"FSK16"}""");
        http.sende("/api/programm/film/" + film + "/werbung-zuordnen", """
                {"werbung":[{"titel":"Limonade","dauer":"PT16M"}]}""").andExpect(status().isNoContent());
        plan = http.lege("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-07\"}");
    }

    @Test
    void vomEntwurfUeberFreigabeUndUmbauZurZusatzvorstellung() throws Exception {
        plane("vorstellung-planen", "2027-01-08T19:00:00Z");
        plane("vorstellung-planen", "2027-01-11T19:00:00Z");
        http.hole(PLANUNG).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ENTWURF"))
                .andExpect(jsonPath("$.eintraege.length()").value(2))
                .andExpect(jsonPath("$.eintraege[0].saalName").value("Saal 1"))
                .andExpect(jsonPath("$.eintraege[0].ende").value("2027-01-08T22:00:00Z"))
                .andExpect(jsonPath("$.eintraege[0].werbung[0].dauer").value("PT16M"))
                .andExpect(jsonPath("$.eintraege[0].kartenpreis.betrag").value("11.00"))
                .andExpect(jsonPath("$.eintraege[0].absetzungsgrund").doesNotExist());
        http.hole("/api/programm/wochenplan-anzeigen?tag=2027-01-09").andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:programm:wochenplan-unbekannt"));

        http.sende("/api/programm/wochenplan/" + plan + "/wochenplan-freigeben", "").andExpect(status().isNoContent());
        http.hole("/api/programm/wochenplan-anzeigen?tag=2027-01-09")
                .andExpect(jsonPath("$.eintraege.length()").value(2));

        http.sende("/api/saalverwaltung/saal/" + saal + "/saal-umbauen", """
                {"gueltigAb":"2027-01-11","saalplan":{"reihen":[{"bezeichnung":"2","anzahlPlaetze":80}]}}""")
                .andExpect(status().isNoContent());
        http.hole("/api/programm/saele-zur-planung-anzeigen?tag=2027-01-11")
                .andExpect(jsonPath("$[0].platzanzahl").value(80));
        http.hole(PLANUNG)
                .andExpect(jsonPath("$.offenerErsatz").value(1))
                .andExpect(jsonPath("$.eintraege[1].absetzungsgrund").value("SAALUMBAU"));

        plane("zusatzvorstellung-planen", "2027-01-11T19:00:00Z");
        http.hole(PLANUNG)
                .andExpect(jsonPath("$.offenerErsatz").value(0))
                .andExpect(jsonPath("$.eintraege.length()").value(3));
    }

    @Test
    void entfernenUndAbsetzen() throws Exception {
        String erste = plane("vorstellung-planen", "2027-01-08T19:00:00Z");
        String zweite = plane("vorstellung-planen", "2027-01-09T19:00:00Z");
        String plaene = "/api/programm/wochenplan/" + plan;
        http.sende(plaene + "/vorstellung-entfernen", "{\"vorstellungId\":\"" + erste + "\"}")
                .andExpect(status().isNoContent());
        http.sende(plaene + "/wochenplan-freigeben", "").andExpect(status().isNoContent());
        http.sende(plaene + "/vorstellung-absetzen", "{\"vorstellungId\":\"" + zweite + "\"}")
                .andExpect(status().isNoContent());

        http.hole(PLANUNG)
                .andExpect(jsonPath("$.eintraege.length()").value(1))
                .andExpect(jsonPath("$.eintraege[0].absetzungsgrund").value("KINOMANAGER"));
    }

    @Test
    void filmplakatWirdBeimPlanenFestgehalten() throws Exception {
        String zuordnen = "/api/programm/film/" + film + "/filmplakat-zuordnen";
        http.sende(zuordnen, "{\"filmplakat\":{\"adresse\":\"https://filmplakate.example/a.jpg\"}}")
                .andExpect(status().isNoContent());
        plane("vorstellung-planen", "2027-01-08T19:00:00Z");
        http.sende(zuordnen, "{\"filmplakat\":{\"adresse\":\"http://filmplakate.example/b.jpg\"}}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.type").value("urn:problem:validation"));
        http.sende(zuordnen, "{}").andExpect(status().isNoContent());
        plane("vorstellung-planen", "2027-01-09T19:00:00Z");
        http.sende("/api/programm/wochenplan/" + plan + "/wochenplan-freigeben", "").andExpect(status().isNoContent());

        http.hole("/api/programm/wochenplan-anzeigen?tag=2027-01-09")
                .andExpect(jsonPath("$.eintraege[0].filmId").value(film))
                .andExpect(jsonPath("$.eintraege[0].filmplakat.adresse").value("https://filmplakate.example/a.jpg"))
                .andExpect(jsonPath("$.eintraege[1].filmplakat").doesNotExist());
    }

    @Test
    void fehlerLautVertrag() throws Exception {
        http.sende("/api/programm/wochenplan", "{\"ersterTag\":\"2027-01-07\"}").andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:programm:wochenplan-existiert-bereits"));
        http.sende("/api/programm/wochenplan/" + film + "/wochenplan-freigeben", "").andExpect(status().isNotFound());
        http.hole("/api/programm/wochenplan-anzeigen?tag=morgen").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.type").value("urn:problem:validation"));
        http.hole("/api/programm/wochenplan-anzeigen").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.type").value("urn:problem:validation"));
        http.sende("/api/saalverwaltung/saal", """
                {"name":" SAAL 1","gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":1}]}}""")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:saalverwaltung:saalname-bereits-vergeben"));
        http.sende("/api/saalverwaltung/saal", """
                {"name":"Saal 2","gueltigAb":"2027-01-01","saalplan":{"reihen":[]}}""").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.type").value("urn:problem:validation"));
        http.sende("/api/saalverwaltung/saal/" + saal + "/saal-umbauen", """
                {"gueltigAb":"2027-01-01","saalplan":{"reihen":[{"bezeichnung":"1","anzahlPlaetze":1}]}}""")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:saalverwaltung:umbau-am-selben-tag-vorhanden"));
    }

    private String plane(String operation, String beginn) throws Exception {
        return http.ergebnis("/api/programm/wochenplan/" + plan + "/" + operation, """
                {"art":"FILMVORSTELLUNG","saalId":"%s","beginn":"%s","filmId":"%s",
                 "kartenpreis":{"betrag":"11.00","waehrung":"EUR"}}""".formatted(saal, beginn, film));
    }
}
