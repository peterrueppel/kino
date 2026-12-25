package de.kino.shared.adapter.event;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.locks.ReentrantLock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Stellt Events zwischen den Kontexten nach dem Commit zu, eines nach dem anderen und in der Reihenfolge, in der sie
 * entstanden sind. Ein Event bekommt seinen Platz in der Reihe schon beim Veröffentlichen. Zu diesem Zeitpunkt hält die
 * Transaktion die Zeilensperre des Aggregats, deshalb kann kein späteres Event desselben Aggregats überholen, auch
 * wenn dessen Aufruf zuerst fertig ist.
 *
 * <p>Der auslösende Aufruf kehrt erst zurück, wenn seine Events und alle daraus folgenden zugestellt sind.
 * Bei einem Neustart gehen noch nicht zugestellte Events verloren.
 */
@Component
public class Ereigniszustellung {

    private static final Logger LOG = LoggerFactory.getLogger(Ereigniszustellung.class);

    private final ApplicationEventPublisher publisher;
    private final TransactionTemplate traeger = new TransactionTemplate(new OhneRessource());

    /** Zugriff nur mit dem Monitor von {@code reihe}. */
    private final Queue<Sendung> reihe = new ArrayDeque<>();

    /** Es stellt immer nur ein Thread zu, dann aber alles, was an der Reihe ist. */
    private final ReentrantLock zusteller = new ReentrantLock();

    /** Zugriff nur mit {@code zusteller}. */
    private Sendung aktuelle;

    public Ereigniszustellung(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    /** Nur in einer Transaktion. Wird sie zurückgerollt, entfällt das Event. */
    public void veroeffentliche(Object event) {
        Sendung sendung = new Sendung(event);
        abschlussDerTransaktion().sendungen.add(sendung);
        synchronized (reihe) {
            reihe.add(sendung);
        }
    }

    private Abschluss abschlussDerTransaktion() {
        for (TransactionSynchronization vorhandene : TransactionSynchronizationManager.getSynchronizations()) {
            if (vorhandene instanceof Abschluss abschluss) {
                return abschluss;
            }
        }
        Abschluss abschluss = new Abschluss();
        TransactionSynchronizationManager.registerSynchronization(abschluss);
        return abschluss;
    }

    private void stelleZu() {
        zusteller.lock();
        try {
            for (Sendung sendung = naechste(); sendung != null; sendung = naechste()) {
                aktuelle = sendung;
                try {
                    Object event = sendung.event;
                    traeger.executeWithoutResult(status -> publisher.publishEvent(event));
                } catch (RuntimeException e) {
                    LOG.error("Event {} konnte nicht zugestellt werden", sendung.event.getClass().getSimpleName(), e);
                } finally {
                    aktuelle = null;
                    sendung.abschliessen();
                }
            }
        } finally {
            zusteller.unlock();
        }
    }

    /** Null, wenn die Reihe leer ist oder die vorderste Transaktion noch läuft. Deren Thread stellt danach weiter zu. */
    private Sendung naechste() {
        synchronized (reihe) {
            while (!reihe.isEmpty() && reihe.peek().stand == Stand.VERWORFEN) {
                reihe.remove().abschliessen();
            }
            return reihe.isEmpty() || reihe.peek().stand == Stand.OFFEN ? null : reihe.remove();
        }
    }

    private enum Stand { OFFEN, BEREIT, VERWORFEN }

    private static final class Sendung {

        private final Object event;
        private final List<Sendung> folgen = new ArrayList<>();
        private final CompletableFuture<Void> erledigt = new CompletableFuture<>();
        private Stand stand = Stand.OFFEN;

        private Sendung(Object event) {
            this.event = event;
        }

        /** Erledigt ist eine Sendung erst mit allen Events, die beim Zustellen entstanden sind. */
        private void abschliessen() {
            CompletableFuture.allOf(folgen.stream().map(f -> f.erledigt).toArray(CompletableFuture[]::new))
                    .thenRun(() -> erledigt.complete(null));
        }
    }

    /** Gibt alle Events einer Transaktion gemeinsam frei. */
    private final class Abschluss implements TransactionSynchronization {

        private final List<Sendung> sendungen = new ArrayList<>();

        @Override
        public void afterCompletion(int status) {
            synchronized (reihe) {
                sendungen.forEach(s -> s.stand = status == STATUS_COMMITTED ? Stand.BEREIT : Stand.VERWORFEN);
            }
            if (zusteller.isHeldByCurrentThread()) {
                // Beim Zustellen entstanden: Die Schleife weiter außen stellt auch diese Events zu.
                aktuelle.folgen.addAll(sendungen);
                return;
            }
            stelleZu();
            sendungen.forEach(s -> s.erledigt.join());
        }
    }
}
