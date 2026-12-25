package de.kino.shared.adapter.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.support.StaticListableBeanFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.support.TransactionTemplate;

@Timeout(30)
class EreigniszustellungTest {

    private static final int VERSUCHE = 3;

    private final DriverManagerDataSource datenbank = new DriverManagerDataSource(
            "jdbc:h2:mem:" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000");
    private final JdbcTemplate jdbc = new JdbcTemplate(datenbank);
    private final DataSourceTransactionManager transaktionen = new DataSourceTransactionManager(datenbank);
    private final TransactionTemplate transaktion = new TransactionTemplate(transaktionen);
    private final Prozess prozess = new Prozess(Duration.ZERO);

    @BeforeEach
    void tabellen() {
        new ResourceDatabasePopulator(new ClassPathResource("schema.sql")).execute(datenbank);
        jdbc.execute("create table empfangen (id bigint generated always as identity, empfaenger varchar(20), text varchar(50))");
        jdbc.execute("create table zaehler (stand int)");
        jdbc.execute("insert into zaehler values (0)");
    }

    @Test
    void jederEmpfaengerBekommtDieEventsInIhrerReihenfolgeUndDanachIstDieOutboxLeer() {
        prozess.veroeffentliche("1", "2");
        assertThat(empfangen("a")).containsExactly("1", "2");
        assertThat(empfangen("b")).containsExactly("1", "2");
        assertThat(anzahl("outbox_ereignis")).isZero();
        assertThat(anzahl("outbox_zustellung")).isZero();
    }

    @Test
    void folgenSindBeiDerRueckkehrZugestelltUndStehenHintenAn() {
        prozess.veroeffentliche("löst Folge aus", "danach");
        assertThat(empfangen("a")).containsExactly("löst Folge aus", "danach", "Folge");
    }

    @Test
    void zurueckgerolltesEntfaellt() {
        transaktion.executeWithoutResult(status -> {
            prozess.zustellung.veroeffentliche(new Meldung("zurückgerollt"));
            status.setRollbackOnly();
        });
        prozess.veroeffentliche("1");
        assertThat(empfangen("a")).containsExactly("1");
    }

    @Test
    void nurInEinerTransaktion() {
        assertThatThrownBy(() -> prozess.zustellung.veroeffentliche(new Meldung("1")))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void einFehlversuchHinterlaesstNichtsUndWirdVorAllenSpaeterenWiederholt() {
        Prozess langsam = new Prozess(Duration.ofMillis(300));
        langsam.fehlversuche.put("wackelig", 1);
        langsam.veroeffentliche("wackelig", "danach");
        assertThat(empfangen("a")).isEmpty();
        assertThat(empfangen("b")).as("andere Empfänger warten nicht").containsExactly("wackelig", "danach");

        warteAufWiederholung(langsam, 2);
        assertThat(empfangen("a")).containsExactly("wackelig", "danach");
        assertThat(empfangen("b")).hasSize(2);
    }

    @Test
    void nachDemLetztenVersuchBleibtDasEventLiegenUndEsGehtWeiter() {
        prozess.fehlversuche.put("kaputt", Integer.MAX_VALUE);
        prozess.veroeffentliche("kaputt", "danach");
        warteAufWiederholung(prozess, 1);
        assertThat(empfangen("a")).containsExactly("danach");
        assertThat(jdbc.queryForList("select stand || versuche from outbox_zustellung", String.class))
                .containsExactly("GESCHEITERT" + VERSUCHE);
        assertThat(anzahl("outbox_ereignis")).isEqualTo(1);
    }

    @Test
    void einScheiternderTeilHaeltDieUebrigenNichtAuf() {
        prozess.fehlversuche.put("Teil 1", Integer.MAX_VALUE);
        transaktion.executeWithoutResult(status ->
                prozess.zustellung.veroeffentliche(new Mehrteilig(List.of("Teil 1", "Teil 2"))));
        warteAufWiederholung(prozess, 1);
        assertThat(empfangen("a")).containsExactly("Teil 2");
    }

    @Test
    void einNeustartVerliertNichts() {
        Prozess vorher = new Prozess(Duration.ofMillis(100));
        vorher.fehlversuche.put("1", 1);
        vorher.veroeffentliche("1", "2");
        assertThat(empfangen("a")).isEmpty();

        warteAufWiederholung(new Prozess(Duration.ZERO), 2);
        assertThat(empfangen("a")).containsExactly("1", "2");
    }

    /** Zwei Prozesse ändern gleichzeitig dasselbe Aggregat und stellen beide zu. */
    @Test
    void auchMitZweiProzessenKommtAllesGenauEinmalUndInDerReihenfolgeDerAenderungen() throws Exception {
        Prozess anderer = new Prozess(Duration.ZERO);
        List<CompletableFuture<Void>> laufende = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            Prozess p = i % 2 == 0 ? prozess : anderer;
            laufende.add(CompletableFuture.runAsync(() -> {
                for (int runde = 0; runde < 15; runde++) {
                    transaktion.executeWithoutResult(status -> {
                        jdbc.update("update zaehler set stand = stand + 1");
                        p.zustellung.veroeffentliche(new Meldung(
                                "" + jdbc.queryForObject("select stand from zaehler", Integer.class)));
                    });
                }
            }, start -> Thread.ofPlatform().start(start)));
        }
        CompletableFuture.allOf(laufende.toArray(CompletableFuture[]::new)).get(25, TimeUnit.SECONDS);
        prozess.zustellung.stelleLiegengebliebeneZu();

        List<String> erwartet = new ArrayList<>();
        for (int i = 1; i <= 90; i++) {
            erwartet.add("" + i);
        }
        assertThat(empfangen("a")).isEqualTo(erwartet);
        assertThat(empfangen("b")).isEqualTo(erwartet);
    }

    private void warteAufWiederholung(Prozess p, int anzahl) {
        long ende = System.currentTimeMillis() + 10_000;
        while (empfangen("a").size() < anzahl) {
            assertThat(System.currentTimeMillis()).as("wird nicht wiederholt").isLessThan(ende);
            p.zustellung.stelleLiegengebliebeneZu();
        }
    }

    private List<String> empfangen(String empfaenger) {
        return jdbc.queryForList("select text from empfangen where empfaenger = ? order by id", String.class, empfaenger);
    }

    private int anzahl(String tabelle) {
        return jdbc.queryForObject("select count(*) from " + tabelle, Integer.class);
    }

    record Meldung(String text) {
    }

    record Mehrteilig(List<String> teile) {
    }

    /** Ein Prozess mit zwei Empfängern auf der gemeinsamen Datenbank. Nur Empfänger a scheitert auf Wunsch. */
    private final class Prozess {

        final ConcurrentHashMap<String, Integer> fehlversuche = new ConcurrentHashMap<>();
        final Ereigniszustellung zustellung;

        Prozess(Duration wartezeit) {
            StaticListableBeanFactory beans = new StaticListableBeanFactory();
            beans.addBean("a", (Ereignisempfaenger) () -> Empfaenge.fuer("a")
                    .von(Meldung.class, m -> empfange("a", m.text()))
                    .jeTeil(Mehrteilig.class, Mehrteilig::teile, text -> empfange("a", text)));
            beans.addBean("b", (Ereignisempfaenger) () -> Empfaenge.fuer("b")
                    .von(Meldung.class, m -> empfange("b", m.text())));
            zustellung = new Ereigniszustellung(jdbc, transaktionen,
                    beans.getBeanProvider(jakarta.persistence.EntityManager.class),
                    beans.getBeanProvider(Ereignisempfaenger.class), wartezeit, VERSUCHE);
        }

        void veroeffentliche(String... texte) {
            transaktion.executeWithoutResult(status -> {
                for (String text : texte) {
                    zustellung.veroeffentliche(new Meldung(text));
                }
            });
        }

        /** Schreibt erst und scheitert dann: Übrig bleiben darf davon nichts. */
        private void empfange(String empfaenger, String text) {
            jdbc.update("insert into empfangen (empfaenger, text) values (?, ?)", empfaenger, text);
            if (!empfaenger.equals("a")) {
                return;
            }
            if (text.equals("löst Folge aus")) {
                transaktion.executeWithoutResult(status -> zustellung.veroeffentliche(new Meldung("Folge")));
            }
            AtomicInteger offen = new AtomicInteger();
            fehlversuche.computeIfPresent(text, (t, rest) -> {
                offen.set(rest);
                return rest - 1;
            });
            if (offen.get() > 0) {
                throw new IllegalArgumentException("absichtlich");
            }
        }
    }
}
