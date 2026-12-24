package de.kino.programm.adapter.out.messaging;

import de.kino.programm.application.port.out.ProgrammEreignisse;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * FilmAngelegt steht nicht unter integration.publishes und verlässt den Kontext nicht.
 * Die Übersetzung in die Published Language kommt mit den Slices, die solche Events melden.
 */
@Component
class ProgrammEreignisseAdapter implements ProgrammEreignisse {

    private static final Logger LOG = LoggerFactory.getLogger(ProgrammEreignisseAdapter.class);

    @Override
    public void veroeffentliche(List<Object> domainEvents) {
        domainEvents.forEach(event -> LOG.debug("Domain Event: {}", event));
    }
}
