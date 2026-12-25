package de.kino;

import static org.assertj.core.api.Assertions.assertThat;

import de.kino.saalverwaltung.api.SaalEingerichtet;
import de.kino.saalverwaltung.application.port.in.SaalEinrichtenCommand;
import de.kino.saalverwaltung.application.port.in.SaeleAnzeigenQuery;
import de.kino.saalverwaltung.application.port.in.SaeleVerwalten;
import de.kino.saalverwaltung.domain.model.Reihe;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.Saalplan;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.json.JsonMapper;

/** Mit einer Datei als Datenbank überstehen Daten und wartende Events einen Neustart (ADR 0003). */
@Timeout(30)
class NeustartIntegrationTest {

    private static final LocalDate AB = LocalDate.of(2027, 1, 1);
    private static final Saalplan SAALPLAN = new Saalplan(List.of(new Reihe("1", 10)));

    @TempDir
    Path verzeichnis;

    @Test
    void datenUndWartendeEventsBleibenErhalten() throws Exception {
        SaalId saal;
        UUID wartender = UUID.randomUUID();
        try (ConfigurableApplicationContext vorher = starte("1h")) {
            saal = vorher.getBean(SaeleVerwalten.class).saalEinrichten(new SaalEinrichtenCommand("Saal 1", SAALPLAN, AB));
            lasseEventLiegen(vorher.getBean(JdbcTemplate.class), new SaalEingerichtet(
                    wartender, "Saal 2", List.of(new de.kino.saalverwaltung.api.Reihe("1", 10)), AB));
        }

        try (ConfigurableApplicationContext nachher = starte("100ms")) {
            assertThat(nachher.getBean(SaeleVerwalten.class).saeleAnzeigen(new SaeleAnzeigenQuery()))
                    .singleElement().satisfies(s -> assertThat(s.name()).isEqualTo("Saal 1"));
            JdbcTemplate jdbc = nachher.getBean(JdbcTemplate.class);
            assertThat(jdbc.queryForObject("select letzte_nr from outbox_reihe", Long.class)).isEqualTo(2);
            while (jdbc.queryForObject("select count(*) from outbox_zustellung", Integer.class) > 0) {
                Thread.sleep(20);
            }
            assertThat(jdbc.queryForList("select id from programm_saal", UUID.class))
                    .containsExactlyInAnyOrder(saal.value(), wartender);
        }
    }

    /** Wie nach einem Absturz zwischen Commit und Zustellung. Erst in einer Sekunde fällig, also nach dem Neustart. */
    private static void lasseEventLiegen(JdbcTemplate jdbc, SaalEingerichtet event) {
        jdbc.update("update outbox_reihe set letzte_nr = 2");
        jdbc.update("insert into outbox_ereignis (nr, typ, inhalt) values (2, ?, ?)",
                SaalEingerichtet.class.getName(), JsonMapper.builder().build().writeValueAsString(event));
        jdbc.update("""
                insert into outbox_zustellung (empfaenger, ereignis_nr, teil, stand, versuche, naechster_versuch)
                values ('programm', 2, 0, 'OFFEN', 0, ?)""", OffsetDateTime.now().plusSeconds(1));
    }

    private ConfigurableApplicationContext starte(String wartezeit) {
        return new SpringApplicationBuilder(KinoApplication.class)
                .run("--server.port=0", "--kino.datenbank.ort=file:" + verzeichnis.resolve("kino"), "--kino.outbox.wartezeit=" + wartezeit);
    }
}
