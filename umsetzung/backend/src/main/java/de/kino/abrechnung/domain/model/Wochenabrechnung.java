package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.AggregateRoot;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

/** Abgeschlossene Zusammenstellung einer Kinowoche für die Buchhaltung. */
public class Wochenabrechnung extends AggregateRoot {

    private static final int TAGE = 7;

    private final WochenabrechnungId id;
    private final LocalDate ersterTag;
    private final List<Abrechnungsposition> positionen;

    private Wochenabrechnung(WochenabrechnungId id, LocalDate ersterTag, List<Abrechnungsposition> positionen) {
        this.id = id;
        this.ersterTag = ersterTag;
        this.positionen = List.copyOf(positionen);
    }

    /** Command WochenabrechnungErstellen. Dass es nur eine je Kinowoche gibt, prüft der Wochenabschluss. */
    public static Wochenabrechnung wochenabrechnungErstellen(LocalDate ersterTag, List<Abrechnungsposition> positionen,
            LocalDate heute) {
        pruefeErsterTag(ersterTag);
        pruefeBeendet(ersterTag, heute);
        Wochenabrechnung neu = new Wochenabrechnung(WochenabrechnungId.neu(), ersterTag, positionen);
        neu.registriere(new WochenabrechnungErstellt(neu.id, ersterTag));
        return neu;
    }

    public static Wochenabrechnung rekonstituieren(WochenabrechnungId id, LocalDate ersterTag,
            List<Abrechnungsposition> positionen) {
        return new Wochenabrechnung(id, ersterTag, positionen);
    }

    /** INV-1: Eine Kinowoche wird erst nach ihrem Ende abgerechnet. */
    private static void pruefeBeendet(LocalDate ersterTag, LocalDate heute) {
        if (heute.isBefore(ersterTag.plusDays(TAGE))) {
            throw new KinowocheNichtBeendet();
        }
    }

    /** INV-2: Der erste Tag ist ein Donnerstag. */
    private static void pruefeErsterTag(LocalDate ersterTag) {
        if (ersterTag.getDayOfWeek() != DayOfWeek.THURSDAY) {
            throw new KinowocheBeginntNichtAmDonnerstag();
        }
    }

    /** Was diese Wochenabrechnung zu einer Vorstellung ausweist. */
    public List<Abrechnungsposition> positionenZu(VorstellungId vorstellungId) {
        return positionen.stream().filter(p -> p.vorstellungId().equals(vorstellungId)).toList();
    }

    public WochenabrechnungId id() {
        return id;
    }

    public LocalDate ersterTag() {
        return ersterTag;
    }

    public List<Abrechnungsposition> positionen() {
        return positionen;
    }
}
