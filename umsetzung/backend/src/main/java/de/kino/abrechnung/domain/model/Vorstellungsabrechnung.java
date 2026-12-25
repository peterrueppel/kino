package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.AggregateRoot;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** Laufende Summen einer Vorstellung. */
public class Vorstellungsabrechnung extends AggregateRoot {

    private final VorstellungId id;
    private final String titel;
    private final Instant beginn;
    private final long platzanzahl;
    private long verkaufteKinokarten;
    private Geldbetrag einnahmen;
    private final Set<String> verbuchteAuftraege;
    private final Set<String> zurueckgegebeneKinokarten;
    private boolean abgesetzt;

    private Vorstellungsabrechnung(VorstellungId id, String titel, Instant beginn, long platzanzahl,
            long verkaufteKinokarten, Geldbetrag einnahmen, Collection<String> verbuchteAuftraege,
            Collection<String> zurueckgegebeneKinokarten, boolean abgesetzt) {
        this.id = id;
        this.titel = titel;
        this.beginn = beginn;
        this.platzanzahl = platzanzahl;
        this.verkaufteKinokarten = verkaufteKinokarten;
        this.einnahmen = einnahmen;
        this.verbuchteAuftraege = new LinkedHashSet<>(verbuchteAuftraege);
        this.zurueckgegebeneKinokarten = new LinkedHashSet<>(zurueckgegebeneKinokarten);
        this.abgesetzt = abgesetzt;
    }

    /** Command VorstellungsabrechnungEroeffnen. */
    public static Vorstellungsabrechnung vorstellungsabrechnungEroeffnen(VorstellungId id, String titel, Instant beginn,
            long platzanzahl) {
        Vorstellungsabrechnung neu = new Vorstellungsabrechnung(id, titel, beginn, platzanzahl, 0, Geldbetrag.NULL_EURO,
                List.of(), List.of(), false);
        neu.registriere(new VorstellungsabrechnungEroeffnet(id));
        return neu;
    }

    public static Vorstellungsabrechnung rekonstituieren(VorstellungId id, String titel, Instant beginn, long platzanzahl,
            long verkaufteKinokarten, Geldbetrag einnahmen, Collection<String> verbuchteAuftraege,
            Collection<String> zurueckgegebeneKinokarten, boolean abgesetzt) {
        return new Vorstellungsabrechnung(id, titel, beginn, platzanzahl, verkaufteKinokarten, einnahmen,
                verbuchteAuftraege, zurueckgegebeneKinokarten, abgesetzt);
    }

    /** Command VerkaufVerbuchen, INV-1: Jeder Kauf wird höchstens einmal verbucht. Eine Wiederholung ändert nichts. */
    public void verkaufVerbuchen(String auftragsnummer, long anzahlKinokarten, Geldbetrag betrag) {
        if (verbuchteAuftraege.add(auftragsnummer)) {
            verkaufteKinokarten += anzahlKinokarten;
            einnahmen = einnahmen.plus(betrag);
            registriere(new VerkaufVerbucht(id, auftragsnummer));
        }
    }

    /**
     * Command RueckgabeVerbuchen, INV-2: Jede Kinokarte wird höchstens einmal als zurückgegeben verbucht.
     * Der Betrag gilt für alle Kinokarten zusammen, deshalb zählt eine Meldung ganz oder gar nicht.
     */
    public void rueckgabeVerbuchen(List<String> kartennummern, Geldbetrag betrag) {
        if (kartennummern.stream().noneMatch(zurueckgegebeneKinokarten::contains)) {
            zurueckgegebeneKinokarten.addAll(kartennummern);
            verkaufteKinokarten -= kartennummern.size();
            einnahmen = einnahmen.minus(betrag);
            registriere(new RueckgabeVerbucht(id, List.copyOf(kartennummern)));
        }
    }

    /** Command AbsetzungVermerken. */
    public void absetzungVermerken() {
        abgesetzt = true;
        registriere(new AbsetzungVermerkt(id));
    }

    /** Anteil verkaufter Plätze an allen Plätzen in Prozent, auf eine Nachkommastelle gerundet. */
    public BigDecimal auslastungProzent() {
        return BigDecimal.valueOf(verkaufteKinokarten * 100)
                .divide(BigDecimal.valueOf(platzanzahl), 1, RoundingMode.HALF_UP);
    }

    /** Eine abgesetzte Vorstellung zählt nur noch, solange nicht alle Kinokarten erstattet sind. */
    public boolean istAuszuweisen() {
        return !abgesetzt || verkaufteKinokarten > 0;
    }

    public VorstellungId id() {
        return id;
    }

    public String titel() {
        return titel;
    }

    public Instant beginn() {
        return beginn;
    }

    public long platzanzahl() {
        return platzanzahl;
    }

    public long verkaufteKinokarten() {
        return verkaufteKinokarten;
    }

    public Geldbetrag einnahmen() {
        return einnahmen;
    }

    public Set<String> verbuchteAuftraege() {
        return Set.copyOf(verbuchteAuftraege);
    }

    public Set<String> zurueckgegebeneKinokarten() {
        return Set.copyOf(zurueckgegebeneKinokarten);
    }

    public boolean abgesetzt() {
        return abgesetzt;
    }
}
