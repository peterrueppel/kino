package de.kino.abrechnung.application.service;

import de.kino.abrechnung.application.port.in.AbsetzungVermerkenCommand;
import de.kino.abrechnung.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.abrechnung.application.port.in.RueckgabeVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VerkaufVerbuchenCommand;
import de.kino.abrechnung.application.port.in.VorstellungsabrechnungEroeffnenCommand;
import de.kino.abrechnung.application.port.out.VorstellungsabrechnungRepository;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Vorstellungsabrechnung;
import de.kino.shared.application.AggregatNichtGefunden;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Läuft nach dem Commit des auslösenden Kontexts, deshalb je Aufruf in einer eigenen Transaktion. */
@Service
public class ProgrammUndVerkaeufeUebernehmenService implements ProgrammUndVerkaeufeUebernehmen {

    private final VorstellungsabrechnungRepository abrechnungen;

    public ProgrammUndVerkaeufeUebernehmenService(VorstellungsabrechnungRepository abrechnungen) {
        this.abrechnungen = abrechnungen;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void vorstellungsabrechnungEroeffnen(VorstellungsabrechnungEroeffnenCommand c) {
        if (abrechnungen.finde(c.vorstellungId()).isEmpty()) {
            abrechnungen.speichere(Vorstellungsabrechnung.vorstellungsabrechnungEroeffnen(
                    c.vorstellungId(), c.titel(), c.beginn(), c.platzanzahl()));
        }
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void verkaufVerbuchen(VerkaufVerbuchenCommand c) {
        Vorstellungsabrechnung abrechnung = lade(c.vorstellungId());
        abrechnung.verkaufVerbuchen(c.auftragsnummer(), c.anzahlKinokarten(), c.betrag());
        abrechnungen.speichere(abrechnung);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void rueckgabeVerbuchen(RueckgabeVerbuchenCommand c) {
        Vorstellungsabrechnung abrechnung = lade(c.vorstellungId());
        abrechnung.rueckgabeVerbuchen(c.kartennummern(), c.betrag());
        abrechnungen.speichere(abrechnung);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void absetzungVermerken(AbsetzungVermerkenCommand command) {
        abrechnungen.finde(command.vorstellungId()).ifPresent(abrechnung -> {
            abrechnung.absetzungVermerken();
            abrechnungen.speichere(abrechnung);
        });
    }

    private Vorstellungsabrechnung lade(VorstellungId id) {
        return abrechnungen.finde(id).orElseThrow(() -> new AggregatNichtGefunden("Vorstellungsabrechnung", id.value()));
    }
}
