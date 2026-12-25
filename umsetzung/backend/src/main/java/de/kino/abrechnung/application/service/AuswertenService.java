package de.kino.abrechnung.application.service;

import de.kino.abrechnung.application.port.in.Auslastung;
import de.kino.abrechnung.application.port.in.AuslastungAnzeigenQuery;
import de.kino.abrechnung.application.port.in.Auswerten;
import de.kino.abrechnung.application.port.out.VorstellungsabrechnungRepository;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.shared.domain.ValidationException;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuswertenService implements Auswerten {

    private final VorstellungsabrechnungRepository abrechnungen;

    public AuswertenService(VorstellungsabrechnungRepository abrechnungen) {
        this.abrechnungen = abrechnungen;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Auslastung> auslastungAnzeigen(AuslastungAnzeigenQuery query) {
        if (query.bis().isBefore(query.von())) {
            throw new ValidationException("Der Zeitraum endet vor seinem Beginn");
        }
        return abrechnungen.findeImZeitraum(query.von(), query.bis()).stream()
                .map(abrechnungen::finde)
                .flatMap(Optional::stream)
                .filter(Vorstellungsabrechnung::istAuszuweisen)
                .sorted(Comparator.comparing(Vorstellungsabrechnung::beginn).thenComparing(v -> v.id().value()))
                .map(v -> new Auslastung(v.id(), v.titel(), v.beginn(), v.platzanzahl(), v.verkaufteKinokarten(),
                        v.einnahmen(), v.auslastungProzent()))
                .toList();
    }
}
