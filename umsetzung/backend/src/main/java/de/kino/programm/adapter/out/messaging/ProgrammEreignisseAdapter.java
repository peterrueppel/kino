package de.kino.programm.adapter.out.messaging;

import de.kino.programm.api.VorstellungAbgesetzt;
import de.kino.programm.api.Werbespot;
import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.programm.api.ZusatzvorstellungGeplant;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.domain.model.FreigegebeneVorstellung;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

/** Übersetzt die Events unter integration.publishes in die Published Language. Alle anderen bleiben im Kontext. */
@Component
class ProgrammEreignisseAdapter implements ProgrammEreignisse {

    private final ApplicationEventPublisher publisher;

    ProgrammEreignisseAdapter(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    @Override
    public void veroeffentliche(List<Object> domainEvents) {
        for (Object event : domainEvents) {
            switch (event) {
                case de.kino.programm.domain.model.WochenplanFreigegeben e ->
                        publisher.publishEvent(new WochenplanFreigegeben(e.wochenplanId().value(), e.ersterTag(),
                                e.vorstellungen().stream().map(ProgrammEreignisseAdapter::uebersetze).toList()));
                case de.kino.programm.domain.model.VorstellungAbgesetzt e ->
                        publisher.publishEvent(new VorstellungAbgesetzt(e.vorstellungId().value()));
                case de.kino.programm.domain.model.ZusatzvorstellungGeplant e ->
                        publisher.publishEvent(new ZusatzvorstellungGeplant(uebersetze(e.vorstellung())));
                default -> { }
            }
        }
    }

    private static de.kino.programm.api.FreigegebeneVorstellung uebersetze(FreigegebeneVorstellung v) {
        return new de.kino.programm.api.FreigegebeneVorstellung(v.vorstellungId().value(), v.art().name(), v.titel(),
                v.altersfreigabe() == null ? null : v.altersfreigabe().name(), v.saalId().value(), v.saalName(),
                v.platzanzahl(), v.beginn(), v.ende(),
                v.werbung().stream().map(w -> new Werbespot(w.titel(), w.dauer())).toList(), v.eisverkauf(),
                v.kartenpreis() == null ? null : v.kartenpreis().betrag(),
                v.kartenpreis() == null ? null : v.kartenpreis().waehrung());
    }
}
