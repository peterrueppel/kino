package de.kino.programm.adapter.out.messaging;

import de.kino.programm.api.VorstellungAbgesetzt;
import de.kino.programm.api.Werbespot;
import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.programm.api.ZusatzvorstellungGeplant;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.domain.model.FreigegebeneVorstellung;
import de.kino.shared.adapter.event.Ereigniszustellung;
import java.util.List;
import org.springframework.stereotype.Component;

/** Übersetzt die Events unter integration.publishes in die Published Language. Alle anderen bleiben im Kontext. */
@Component
class ProgrammEreignisseAdapter implements ProgrammEreignisse {

    private final Ereigniszustellung zustellung;

    ProgrammEreignisseAdapter(Ereigniszustellung zustellung) {
        this.zustellung = zustellung;
    }

    @Override
    public void veroeffentliche(List<Object> domainEvents) {
        for (Object event : domainEvents) {
            switch (event) {
                case de.kino.programm.domain.model.WochenplanFreigegeben e ->
                        zustellung.veroeffentliche(new WochenplanFreigegeben(e.wochenplanId().value(), e.ersterTag(),
                                e.vorstellungen().stream().map(ProgrammEreignisseAdapter::uebersetze).toList()));
                case de.kino.programm.domain.model.VorstellungAbgesetzt e ->
                        zustellung.veroeffentliche(new VorstellungAbgesetzt(e.vorstellungId().value()));
                case de.kino.programm.domain.model.ZusatzvorstellungGeplant e ->
                        zustellung.veroeffentliche(new ZusatzvorstellungGeplant(uebersetze(e.vorstellung())));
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
