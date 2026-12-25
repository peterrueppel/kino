package de.kino.kartenverkauf.adapter.in.scheduler;

import de.kino.kartenverkauf.application.port.in.ReservierungenUeberwachen;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Räumt nur auf: Abgelaufene Reservierungen halten schon vorher keine Plätze mehr. */
@Component
@EnableScheduling
class ReservierungenZeitgeber {

    private final ReservierungenUeberwachen reservierungen;

    ReservierungenZeitgeber(ReservierungenUeberwachen reservierungen) {
        this.reservierungen = reservierungen;
    }

    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT1M")
    void jedeMinute() {
        reservierungen.abgelaufeneReservierungenAufheben();
    }
}
