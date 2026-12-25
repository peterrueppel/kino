package de.kino.abrechnung.adapter.in.event;

import de.kino.abrechnung.application.port.in.AbsetzungVermerkenCommand;
import de.kino.abrechnung.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.abrechnung.application.port.in.RueckgabeVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VerkaufVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VorstellungsabrechnungEroeffnenCommand;
import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.kartenverkauf.api.KinokartenVerkauft;
import de.kino.kartenverkauf.api.KinokartenZurueckgegeben;
import de.kino.kartenverkauf.api.VerkaufteKinokarte;
import de.kino.programm.api.FreigegebeneVorstellung;
import de.kino.programm.api.VorstellungAbgesetzt;
import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.programm.api.ZusatzvorstellungGeplant;
import de.kino.shared.adapter.event.Einzeln;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
class ProgrammUndVerkaeufeListener {

    private static final Set<String> OEFFENTLICH = Set.of("FILMVORSTELLUNG", "KONZERT");

    private final ProgrammUndVerkaeufeUebernehmen uebernahme;

    ProgrammUndVerkaeufeListener(ProgrammUndVerkaeufeUebernehmen uebernahme) {
        this.uebernahme = uebernahme;
    }

    @TransactionalEventListener
    void wochenplanFreigegeben(WochenplanFreigegeben event) {
        Einzeln.uebernimm(event.vorstellungen(), this::eroeffne);
    }

    @TransactionalEventListener
    void zusatzvorstellungGeplant(ZusatzvorstellungGeplant event) {
        eroeffne(event.vorstellung());
    }

    @TransactionalEventListener
    void vorstellungAbgesetzt(VorstellungAbgesetzt event) {
        uebernahme.absetzungVermerken(new AbsetzungVermerkenCommand(new VorstellungId(event.vorstellungId())));
    }

    @TransactionalEventListener
    void kinokartenVerkauft(KinokartenVerkauft event) {
        uebernahme.verkaufVerbuchen(new VerkaufVerbuchenCommand(new VorstellungId(event.vorstellungId()),
                event.auftragsnummer(), event.kinokarten().size(), summe(event.kinokarten())));
    }

    @TransactionalEventListener
    void kinokartenZurueckgegeben(KinokartenZurueckgegeben event) {
        uebernahme.rueckgabeVerbuchen(new RueckgabeVerbuchenCommand(new VorstellungId(event.vorstellungId()),
                event.kinokarten().stream().map(VerkaufteKinokarte::kartennummer).toList(), summe(event.kinokarten())));
    }

    /** Geschlossene Veranstaltungen werden nicht abgerechnet. */
    private void eroeffne(FreigegebeneVorstellung v) {
        if (OEFFENTLICH.contains(v.art())) {
            uebernahme.vorstellungsabrechnungEroeffnen(new VorstellungsabrechnungEroeffnenCommand(
                    new VorstellungId(v.vorstellungId()), v.titel(), v.beginn(), v.platzanzahl()));
        }
    }

    private static Geldbetrag summe(List<VerkaufteKinokarte> kinokarten) {
        return kinokarten.stream().map(k -> new Geldbetrag(k.preis(), k.waehrung()))
                .reduce(Geldbetrag.NULL_EURO, Geldbetrag::plus);
    }
}
