package de.kino.shared.adapter.event;

import jakarta.persistence.EntityManager;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;

/**
 * Outbox für Events zwischen den Kontexten (ADR 0001). Ein Event wird in der Transaktion gespeichert, in der es entsteht.
 * Nach dem Commit bekommt es jeder Empfänger genau einmal, in der Reihenfolge der Commits.
 *
 * <p>Der auslösende Aufruf stellt selbst zu und kehrt danach zurück. Was dabei scheitert, wird im Hintergrund wiederholt.
 * So lange warten alle späteren Events dieses Empfängers, die anderen Empfänger nicht. Nach dem letzten Versuch bleibt
 * das Event mit dem Stand GESCHEITERT liegen, und es geht mit dem nächsten weiter.
 */
@Component
public class Ereigniszustellung {

    private static final Logger LOG = LoggerFactory.getLogger(Ereigniszustellung.class);

    private final JdbcTemplate jdbc;
    private final TransactionTemplate neueTransaktion;
    private final ObjectProvider<EntityManager> entityManager;
    private final ObjectProvider<Ereignisempfaenger> empfaenger;
    private final Duration wartezeit;
    private final int versuche;

    /** Eigenes Format, unabhängig von dem der API-Verträge. */
    private final JsonMapper json = JsonMapper.builder().build();

    /** Je Prozess stellt nur ein Thread zu. Zwischen mehreren Prozessen sperrt die Zeile der Zustellung. */
    private final ReentrantLock zusteller = new ReentrantLock();

    /** @param empfaenger erst beim Zustellen aufgelöst, weil Empfänger selbst Events veröffentlichen */
    public Ereigniszustellung(JdbcTemplate jdbc, PlatformTransactionManager transaktionen,
            ObjectProvider<EntityManager> entityManager, ObjectProvider<Ereignisempfaenger> empfaenger,
            @Value("${kino.outbox.wartezeit}") Duration wartezeit, @Value("${kino.outbox.versuche}") int versuche) {
        this.jdbc = jdbc;
        this.neueTransaktion = new TransactionTemplate(transaktionen);
        this.neueTransaktion.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.entityManager = entityManager;
        this.empfaenger = empfaenger;
        this.wartezeit = wartezeit;
        this.versuche = versuche;
    }

    /** Nur in einer Transaktion. Wird sie zurückgerollt, entfällt das Event. */
    public void veroeffentliche(Object event) {
        for (TransactionSynchronization vorhandene : TransactionSynchronizationManager.getSynchronizations()) {
            if (vorhandene instanceof Abschluss abschluss) {
                abschluss.events.add(event);
                return;
            }
        }
        Abschluss abschluss = new Abschluss();
        abschluss.events.add(event);
        TransactionSynchronizationManager.registerSynchronization(abschluss);
    }

    /** Holt nach, was beim ersten Versuch scheiterte oder vor einem Neustart liegen blieb. */
    @Scheduled(fixedDelayString = "${kino.outbox.wartezeit}")
    void stelleLiegengebliebeneZu() {
        stelleZu();
    }

    /**
     * Die Sperre auf outbox_reihe gilt bis zum Commit. Die Nummern folgen dadurch der Reihenfolge der Commits, auch über
     * mehrere Prozesse hinweg. Vorher muss alles andere geschrieben sein, sonst könnten sich zwei Transaktionen verklemmen.
     */
    private void speichere(List<Object> events) {
        entityManager.ifAvailable(EntityManager::flush);
        jdbc.update("update outbox_reihe set letzte_nr = letzte_nr + ? where id = 1", events.size());
        Long letzte = jdbc.queryForObject("select letzte_nr from outbox_reihe where id = 1", Long.class);
        long nr = letzte - events.size();
        OffsetDateTime jetzt = zeitpunkt(Instant.now());
        for (Object event : events) {
            nr++;
            jdbc.update("insert into outbox_ereignis (nr, typ, inhalt) values (?, ?, ?)",
                    nr, event.getClass().getName(), json.writeValueAsString(event));
            for (Empfaenge e : alleEmpfaenge()) {
                Empfaenge.Verarbeitung<?, ?> verarbeitung = e.zu(event.getClass());
                int teile = verarbeitung == null ? 0 : verarbeitung.anzahlTeile(event);
                for (int teil = 0; teil < teile; teil++) {
                    jdbc.update("""
                            insert into outbox_zustellung
                            (empfaenger, ereignis_nr, teil, stand, versuche, naechster_versuch)
                            values (?, ?, ?, 'OFFEN', 0, ?)""", e.empfaenger(), nr, teil, jetzt);
                }
            }
        }
    }

    private void stelleZu() {
        if (zusteller.isHeldByCurrentThread()) {
            // Beim Zustellen entstanden: Die Schleife weiter außen stellt auch diese Events zu.
            return;
        }
        zusteller.lock();
        try {
            List<Empfaenge> alle = alleEmpfaenge();
            boolean weiter = true;
            while (weiter) {
                weiter = false;
                for (Empfaenge e : alle) {
                    weiter |= stelleNaechstesZu(e);
                }
            }
            // Erledigte Events nicht aufheben: Sie enthalten Kartennummern.
            neueTransaktion.executeWithoutResult(status -> jdbc.update("""
                    delete from outbox_ereignis e
                    where not exists (select 1 from outbox_zustellung z where z.ereignis_nr = e.nr)"""));
        } catch (RuntimeException e) {
            // Der auslösende Aufruf ist schon festgeschrieben und darf daran nicht scheitern.
            LOG.error("Events konnten nicht zugestellt werden, sie bleiben gespeichert", e);
        } finally {
            zusteller.unlock();
        }
    }

    /** @return ob es für diesen Empfänger weitergehen kann */
    private boolean stelleNaechstesZu(Empfaenge empfaenge) {
        Zustellung[] aktuelle = new Zustellung[1];
        try {
            return Boolean.TRUE.equals(neueTransaktion.execute(status -> {
                Zustellung zustellung = sperreVorderste(empfaenge.empfaenger());
                if (zustellung == null || zustellung.naechsterVersuch.isAfter(Instant.now())) {
                    return false;
                }
                aktuelle[0] = zustellung;
                verarbeite(empfaenge, zustellung);
                jdbc.update("delete from outbox_zustellung where empfaenger = ? and ereignis_nr = ? and teil = ?",
                        zustellung.empfaenger, zustellung.nr, zustellung.teil);
                return true;
            }));
        } catch (RuntimeException e) {
            if (aktuelle[0] == null) {
                throw e;
            }
            return vermerkeFehlversuch(aktuelle[0], e);
        }
    }

    private Zustellung sperreVorderste(String name) {
        return jdbc.query("""
                select ereignis_nr, teil, versuche, naechster_versuch from outbox_zustellung
                where empfaenger = ? and stand = 'OFFEN'
                order by ereignis_nr, teil fetch first 1 row only for update""",
                (zeile, i) -> new Zustellung(name, zeile.getLong(1), zeile.getInt(2), zeile.getInt(3),
                        zeile.getObject(4, OffsetDateTime.class).toInstant()),
                name).stream().findFirst().orElse(null);
    }

    private void verarbeite(Empfaenge empfaenge, Zustellung zustellung) {
        jdbc.query("select typ, inhalt from outbox_ereignis where nr = ?", zeile -> {
            Empfaenge.Verarbeitung<?, ?> verarbeitung = empfaenge.zu(zeile.getString(1));
            verarbeitung.verarbeite(json.readValue(zeile.getString(2), verarbeitung.event()), zustellung.teil);
        }, zustellung.nr);
    }

    /** @return ob der Empfänger mit dem nächsten Event weitermacht */
    private boolean vermerkeFehlversuch(Zustellung z, RuntimeException fehler) {
        int bisher = z.versuche + 1;
        boolean gescheitert = bisher >= versuche;
        // Ohne den Inhalt: Kartennummern berechtigen zum Zutritt und gehören nicht ins Log.
        if (gescheitert) {
            LOG.error("Event {} (Teil {}) an {} ist nach {} Versuchen gescheitert und bleibt liegen",
                    z.nr, z.teil, z.empfaenger, bisher, fehler);
        } else {
            LOG.warn("Event {} (Teil {}) an {}: Versuch {} gescheitert, wird wiederholt",
                    z.nr, z.teil, z.empfaenger, bisher, fehler);
        }
        Instant naechster = Instant.now().plus(wartezeit.multipliedBy(1L << Math.min(bisher - 1, 20)));
        neueTransaktion.executeWithoutResult(status -> jdbc.update("""
                update outbox_zustellung set versuche = ?, stand = ?, naechster_versuch = ?
                where empfaenger = ? and ereignis_nr = ? and teil = ?""",
                bisher, gescheitert ? "GESCHEITERT" : "OFFEN", zeitpunkt(naechster), z.empfaenger, z.nr, z.teil));
        return gescheitert;
    }

    private List<Empfaenge> alleEmpfaenge() {
        return empfaenger.orderedStream().map(Ereignisempfaenger::empfaenge).toList();
    }

    private static OffsetDateTime zeitpunkt(Instant instant) {
        return instant.truncatedTo(ChronoUnit.MILLIS).atOffset(ZoneOffset.UTC);
    }

    private record Zustellung(String empfaenger, long nr, int teil, int versuche, Instant naechsterVersuch) {
    }

    /** Speichert alle Events einer Transaktion unmittelbar vor deren Commit und stellt sie danach zu. */
    private final class Abschluss implements TransactionSynchronization {

        private final List<Object> events = new ArrayList<>();

        @Override
        public void beforeCommit(boolean readOnly) {
            speichere(events);
        }

        @Override
        public void afterCompletion(int status) {
            if (status == STATUS_COMMITTED) {
                stelleZu();
            }
        }
    }
}
