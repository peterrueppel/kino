package de.kino.kartenverkauf.adapter.out.messaging;

import de.kino.kartenverkauf.api.KinokartenVerkauft;
import de.kino.kartenverkauf.api.KinokartenZurueckgegeben;
import de.kino.kartenverkauf.application.port.out.VerkaufsEreignisse;
import de.kino.kartenverkauf.domain.model.VerkaufteKinokarte;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

/** Übersetzt die Events unter integration.publishes in die Published Language, ohne E-Mail-Adressen. */
@Component
class VerkaufsEreignisseAdapter implements VerkaufsEreignisse {

    private final ApplicationEventPublisher publisher;

    VerkaufsEreignisseAdapter(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    @Override
    public void veroeffentliche(List<Object> domainEvents) {
        for (Object event : domainEvents) {
            switch (event) {
                case de.kino.kartenverkauf.domain.model.KinokartenVerkauft e ->
                        publisher.publishEvent(new KinokartenVerkauft(e.vorstellungId().value(),
                                e.auftragsnummer().value(), uebersetze(e.kinokarten()), e.verkauftAm()));
                case de.kino.kartenverkauf.domain.model.KinokartenZurueckgegeben e ->
                        publisher.publishEvent(new KinokartenZurueckgegeben(e.vorstellungId().value(),
                                e.auftragsnummer().value(), uebersetze(e.kinokarten())));
                default -> { }
            }
        }
    }

    private static List<de.kino.kartenverkauf.api.VerkaufteKinokarte> uebersetze(List<VerkaufteKinokarte> kinokarten) {
        return kinokarten.stream()
                .map(k -> new de.kino.kartenverkauf.api.VerkaufteKinokarte(k.kartennummer().value(),
                        k.sitzplatz().reihe(), k.sitzplatz().nummer(), k.preis().betrag(), k.preis().waehrung()))
                .toList();
    }
}
