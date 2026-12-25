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
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
class ProgrammUndVerkaeufeListener implements Ereignisempfaenger {

    private static final Set<String> OEFFENTLICH = Set.of("FILMVORSTELLUNG", "KONZERT");

    private final ProgrammUndVerkaeufeUebernehmen uebernahme;

    ProgrammUndVerkaeufeListener(ProgrammUndVerkaeufeUebernehmen uebernahme) {
        this.uebernahme = uebernahme;
    }

    @Override
    public Empfaenge empfaenge() {
        return Empfaenge.fuer("abrechnung")
                .jeTeil(WochenplanFreigegeben.class, WochenplanFreigegeben::vorstellungen, this::eroeffne)
                .von(ZusatzvorstellungGeplant.class, event -> eroeffne(event.vorstellung()))
                .von(VorstellungAbgesetzt.class, this::vorstellungAbgesetzt)
                .von(KinokartenVerkauft.class, this::kinokartenVerkauft)
                .von(KinokartenZurueckgegeben.class, this::kinokartenZurueckgegeben);
    }

    private void vorstellungAbgesetzt(VorstellungAbgesetzt event) {
        uebernahme.absetzungVermerken(new AbsetzungVermerkenCommand(new VorstellungId(event.vorstellungId())));
    }

    private void kinokartenVerkauft(KinokartenVerkauft event) {
        uebernahme.verkaufVerbuchen(new VerkaufVerbuchenCommand(new VorstellungId(event.vorstellungId()),
                event.auftragsnummer(), event.kinokarten().size(), summe(event.kinokarten())));
    }

    private void kinokartenZurueckgegeben(KinokartenZurueckgegeben event) {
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
