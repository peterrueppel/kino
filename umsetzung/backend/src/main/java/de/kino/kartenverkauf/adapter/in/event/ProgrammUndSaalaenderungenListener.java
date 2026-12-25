package de.kino.kartenverkauf.adapter.in.event;

import de.kino.kartenverkauf.application.port.in.BestuhlungErgaenzenCommand;
import de.kino.kartenverkauf.application.port.in.ProgrammUndSaalaenderungenUebernehmen;
import de.kino.kartenverkauf.application.port.in.SaalUebernehmenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungSchliessenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungUebernehmenCommand;
import de.kino.kartenverkauf.domain.model.Altersfreigabe;
import de.kino.kartenverkauf.domain.model.Bestuhlung;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.Reihe;
import de.kino.kartenverkauf.domain.model.SaalId;
import de.kino.kartenverkauf.domain.model.Saalplan;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.programm.api.FreigegebeneVorstellung;
import de.kino.programm.api.VorstellungAbgesetzt;
import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.programm.api.ZusatzvorstellungGeplant;
import de.kino.saalverwaltung.api.SaalEingerichtet;
import de.kino.saalverwaltung.api.SaalUmgebaut;
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
class ProgrammUndSaalaenderungenListener implements Ereignisempfaenger {

    private static final Set<String> OEFFENTLICH = Set.of("FILMVORSTELLUNG", "KONZERT");

    private final ProgrammUndSaalaenderungenUebernehmen aenderungen;

    ProgrammUndSaalaenderungenListener(ProgrammUndSaalaenderungenUebernehmen aenderungen) {
        this.aenderungen = aenderungen;
    }

    @Override
    public Empfaenge empfaenge() {
        return Empfaenge.fuer("kartenverkauf")
                .von(SaalEingerichtet.class, this::saalEingerichtet)
                .von(SaalUmgebaut.class, this::saalUmgebaut)
                .jeTeil(WochenplanFreigegeben.class, WochenplanFreigegeben::vorstellungen, this::uebernimm)
                .von(ZusatzvorstellungGeplant.class, event -> uebernimm(event.vorstellung()))
                .von(VorstellungAbgesetzt.class, this::vorstellungAbgesetzt);
    }

    private void saalEingerichtet(SaalEingerichtet event) {
        aenderungen.saalUebernehmen(new SaalUebernehmenCommand(
                new SaalId(event.saalId()), bestuhlung(event.gueltigAb(), event.reihen())));
    }

    private void saalUmgebaut(SaalUmgebaut event) {
        aenderungen.bestuhlungErgaenzen(new BestuhlungErgaenzenCommand(
                new SaalId(event.saalId()), bestuhlung(event.gueltigAb(), event.reihen())));
    }

    private void vorstellungAbgesetzt(VorstellungAbgesetzt event) {
        aenderungen.vorstellungSchliessen(new VorstellungSchliessenCommand(new VorstellungId(event.vorstellungId())));
    }

    /** Geschlossene Veranstaltungen werden nicht verkauft. */
    private void uebernimm(FreigegebeneVorstellung v) {
        if (OEFFENTLICH.contains(v.art())) {
            aenderungen.vorstellungUebernehmen(new VorstellungUebernehmenCommand(new VorstellungId(v.vorstellungId()),
                    v.titel(), v.beginn(), new SaalId(v.saalId()), new Geldbetrag(v.kartenpreis(), v.waehrung()),
                    v.saalName(), v.altersfreigabe() == null ? null : Altersfreigabe.valueOf(v.altersfreigabe())));
        }
    }

    private static Bestuhlung bestuhlung(LocalDate gueltigAb, List<de.kino.saalverwaltung.api.Reihe> reihen) {
        return new Bestuhlung(gueltigAb, new Saalplan(
                reihen.stream().map(r -> new Reihe(r.bezeichnung(), r.anzahlPlaetze())).toList()));
    }
}
