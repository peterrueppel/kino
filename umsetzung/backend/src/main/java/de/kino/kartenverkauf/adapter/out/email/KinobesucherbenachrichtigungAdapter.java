package de.kino.kartenverkauf.adapter.out.email;

import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.application.port.out.Kinobesucherbenachrichtigung;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.EMail;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Simulation: Es ist kein E-Mail-Versand angebunden. Protokolliert wird erst nach dem Commit und ohne Adresse und
 * Auftragsnummer, denn beide sind vertraulich.
 */
@Component
class KinobesucherbenachrichtigungAdapter implements Kinobesucherbenachrichtigung {

    private static final Logger LOG = LoggerFactory.getLogger(KinobesucherbenachrichtigungAdapter.class);

    private final ApplicationEventPublisher publisher;

    KinobesucherbenachrichtigungAdapter(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    @Override
    public void kinokartenSenden(EMail email, Auftragsnummer auftragsnummer, List<KinokarteAnsicht> kinokarten) {
        publisher.publishEvent(new Nachricht("E-Mail mit " + kinokarten.size() + " Kinokarten gesendet (simuliert)"));
    }

    @Override
    public void absetzungMitteilen(EMail email, Auftragsnummer auftragsnummer, String titel, Instant beginn) {
        publisher.publishEvent(new Nachricht("E-Mail zur abgesetzten Vorstellung " + titel + " gesendet (simuliert)"));
    }

    @TransactionalEventListener
    void nachDemCommit(Nachricht nachricht) {
        LOG.info(nachricht.text());
    }

    record Nachricht(String text) {
    }
}
