package de.kino.saalverwaltung.application.service;

import de.kino.saalverwaltung.application.port.in.SaalEinrichtenCommand;
import de.kino.saalverwaltung.application.port.in.SaalUebersicht;
import de.kino.saalverwaltung.application.port.in.SaalUmbauenCommand;
import de.kino.saalverwaltung.application.port.in.SaeleAnzeigenQuery;
import de.kino.saalverwaltung.application.port.in.SaeleVerwalten;
import de.kino.saalverwaltung.application.port.out.SaalEreignisse;
import de.kino.saalverwaltung.application.port.out.SaalRepository;
import de.kino.saalverwaltung.domain.model.Saal;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.SaalnameBereitsVergeben;
import de.kino.shared.application.AggregatNichtGefunden;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SaeleVerwaltenService implements SaeleVerwalten {

    private final SaalRepository saele;
    private final SaalEreignisse ereignisse;

    public SaeleVerwaltenService(SaalRepository saele, SaalEreignisse ereignisse) {
        this.saele = saele;
        this.ereignisse = ereignisse;
    }

    @Override
    @Transactional
    public SaalId saalEinrichten(SaalEinrichtenCommand command) {
        Saal saal = Saal.saalEinrichten(command.name(), command.saalplan(), command.gueltigAb());
        if (saele.findeZuName(saal.name()).isPresent()) {
            throw new SaalnameBereitsVergeben();
        }
        speichere(saal);
        return saal.id();
    }

    @Override
    @Transactional
    public void saalUmbauen(SaalUmbauenCommand command) {
        Saal saal = saele.finde(command.saalId())
                .orElseThrow(() -> new AggregatNichtGefunden("Saal", command.saalId().value()));
        saal.saalUmbauen(command.saalplan(), command.gueltigAb());
        speichere(saal);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SaalUebersicht> saeleAnzeigen(SaeleAnzeigenQuery query) {
        return saele.findeAlle().stream()
                .sorted(Comparator.comparing(Saal::name).thenComparing(saal -> saal.id().value()))
                .map(saal -> new SaalUebersicht(saal.id(), saal.name(), saal.bestuhlungen()))
                .toList();
    }

    private void speichere(Saal saal) {
        saele.speichere(saal);
        ereignisse.veroeffentliche(saal.entnehmeEvents());
    }
}
