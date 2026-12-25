package de.kino.saalbetrieb.application.service;

import de.kino.saalbetrieb.application.port.in.EinlassKontrollieren;
import de.kino.saalbetrieb.application.port.in.KinokarteEntwertenCommand;
import de.kino.saalbetrieb.application.port.out.KinokarteRepository;
import de.kino.saalbetrieb.domain.model.Kinokarte;
import de.kino.saalbetrieb.domain.model.KinokarteUnbekannt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EinlassKontrollierenService implements EinlassKontrollieren {

    private final KinokarteRepository kinokarten;

    public EinlassKontrollierenService(KinokarteRepository kinokarten) {
        this.kinokarten = kinokarten;
    }

    @Override
    @Transactional
    public void kinokarteEntwerten(KinokarteEntwertenCommand command) {
        Kinokarte kinokarte = kinokarten.finde(command.kartennummer()).orElseThrow(KinokarteUnbekannt::new);
        kinokarte.kinokarteEntwerten(command.vorstellungId());
        kinokarten.speichere(kinokarte);
    }
}
