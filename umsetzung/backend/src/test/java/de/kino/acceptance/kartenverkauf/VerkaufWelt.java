package de.kino.acceptance.kartenverkauf;

import de.kino.acceptance.Ablauf;
import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.application.port.in.KinokartenKaufen;
import de.kino.kartenverkauf.application.port.in.ProgrammUndSaalaenderungenUebernehmen;
import de.kino.kartenverkauf.application.port.in.ReservierungenUeberwachen;
import de.kino.kartenverkauf.application.port.out.Bezahlsystem;
import de.kino.kartenverkauf.application.port.out.Kinobesucherbenachrichtigung;
import de.kino.kartenverkauf.application.service.InMemorySaalRepository;
import de.kino.kartenverkauf.application.service.InMemoryVorstellungRepository;
import de.kino.kartenverkauf.application.service.KinokartenKaufenService;
import de.kino.kartenverkauf.application.service.ProgrammUndSaalaenderungenUebernehmenService;
import de.kino.kartenverkauf.application.service.ReservierungenUeberwachenService;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.EMail;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Zustand eines Szenarios im Kontext Kartenverkauf, mit nachgestelltem Bezahlsystem und E-Mail-Versand. */
public class VerkaufWelt implements Bezahlsystem, Kinobesucherbenachrichtigung {

    final Ablauf ablauf;
    final InMemoryVorstellungRepository vorstellungen = new InMemoryVorstellungRepository();
    final KinokartenKaufen kinokartenKaufen;
    final ProgrammUndSaalaenderungenUebernehmen aenderungen;
    final ReservierungenUeberwachen ueberwachung;
    final List<Geldbetrag> bezahlt = new ArrayList<>();
    final List<Geldbetrag> erstattet = new ArrayList<>();
    final List<String> kinokartenGesendet = new ArrayList<>();
    final List<String> absetzungMitgeteilt = new ArrayList<>();
    boolean lehntAb;

    public VerkaufWelt(Ablauf ablauf) {
        this.ablauf = ablauf;
        kinokartenKaufen = new KinokartenKaufenService(vorstellungen, this, this, events -> { }, ablauf.uhr);
        aenderungen = new ProgrammUndSaalaenderungenUebernehmenService(
                new InMemorySaalRepository(), vorstellungen, this, this, events -> { });
        ueberwachung = new ReservierungenUeberwachenService(vorstellungen, events -> { }, ablauf.uhr);
    }

    @Override
    public boolean bezahlen(Geldbetrag betrag) {
        if (!lehntAb) {
            bezahlt.add(betrag);
        }
        return !lehntAb;
    }

    @Override
    public void erstatten(Auftragsnummer auftragsnummer, Geldbetrag betrag) {
        erstattet.add(betrag);
    }

    @Override
    public void kinokartenSenden(EMail email, Auftragsnummer auftragsnummer, List<KinokarteAnsicht> kinokarten) {
        kinokartenGesendet.add(kinokarten.size() + " an " + email.adresse());
    }

    @Override
    public void absetzungMitteilen(EMail email, Auftragsnummer auftragsnummer, String titel, Instant beginn) {
        absetzungMitgeteilt.add(email.adresse());
    }
}
