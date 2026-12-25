package de.kino.kartenverkauf.application.service;

import de.kino.kartenverkauf.application.port.in.ReservierungenUeberwachen;
import de.kino.kartenverkauf.application.port.out.VerkaufsEreignisse;
import de.kino.kartenverkauf.application.port.out.VorstellungRepository;
import java.time.Clock;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservierungenUeberwachenService implements ReservierungenUeberwachen {

    private final VorstellungRepository vorstellungen;
    private final VerkaufsEreignisse ereignisse;
    private final Clock uhr;

    public ReservierungenUeberwachenService(VorstellungRepository vorstellungen, VerkaufsEreignisse ereignisse, Clock uhr) {
        this.vorstellungen = vorstellungen;
        this.ereignisse = ereignisse;
        this.uhr = uhr;
    }

    @Override
    @Transactional
    public void abgelaufeneReservierungenAufheben() {
        Instant jetzt = uhr.instant();
        vorstellungen.findeMitAbgelaufenenReservierungen(jetzt).forEach(id ->
                vorstellungen.finde(id).ifPresent(vorstellung -> {
                    vorstellung.abgelaufeneReservierungenAufheben(jetzt);
                    vorstellungen.speichere(vorstellung);
                    ereignisse.veroeffentliche(vorstellung.entnehmeEvents());
                }));
    }
}
