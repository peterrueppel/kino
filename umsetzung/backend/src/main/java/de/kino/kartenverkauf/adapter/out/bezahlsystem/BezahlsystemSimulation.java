package de.kino.kartenverkauf.adapter.out.bezahlsystem;

import de.kino.kartenverkauf.application.port.out.Bezahlsystem;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Simulation, solange kein Bezahlsystem angebunden ist: nimmt jede Zahlung an, außer Systemtests stellen es anders ein. */
@Component
class BezahlsystemSimulation implements Bezahlsystem {

    private static final Logger LOG = LoggerFactory.getLogger(BezahlsystemSimulation.class);

    private volatile boolean lehntAb;

    @Override
    public boolean bezahlen(Geldbetrag betrag) {
        LOG.info("Zahlung über {} {} {} (simuliert)", betrag.betrag(), betrag.waehrung(), lehntAb ? "abgelehnt" : "angenommen");
        return !lehntAb;
    }

    @Override
    public void erstatten(Auftragsnummer auftragsnummer, Geldbetrag betrag) {
        LOG.info("{} {} erstattet (simuliert)", betrag.betrag(), betrag.waehrung());
    }

    void lehneAb(boolean ablehnen) {
        lehntAb = ablehnen;
    }
}
