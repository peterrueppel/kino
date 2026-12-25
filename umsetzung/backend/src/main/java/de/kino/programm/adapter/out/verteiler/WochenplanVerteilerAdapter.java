package de.kino.programm.adapter.out.verteiler;

import de.kino.programm.application.port.in.WochenplanAnsicht;
import de.kino.programm.application.port.out.WochenplanVerteiler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Simulation: Externe Werbung und Presse sind noch nicht angebunden, der Plan wird nur protokolliert.
 * Übermittelt wird erst nach dem Commit, deshalb kann ein Fehlschlag die Freigabe nicht rückgängig machen.
 */
@Component
class WochenplanVerteilerAdapter implements WochenplanVerteiler {

    private static final Logger LOG = LoggerFactory.getLogger(WochenplanVerteilerAdapter.class);

    private final ApplicationEventPublisher publisher;

    WochenplanVerteilerAdapter(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    @Override
    public void uebermitteln(WochenplanAnsicht wochenplan) {
        publisher.publishEvent(new Uebermittlung(wochenplan));
    }

    @TransactionalEventListener
    void nachDemCommit(Uebermittlung uebermittlung) {
        LOG.info("Wochenplan ab {} mit {} Vorstellungen an externe Werbung und Presse übermittelt (simuliert)",
                uebermittlung.wochenplan().ersterTag(), uebermittlung.wochenplan().eintraege().size());
    }

    record Uebermittlung(WochenplanAnsicht wochenplan) {
    }
}
