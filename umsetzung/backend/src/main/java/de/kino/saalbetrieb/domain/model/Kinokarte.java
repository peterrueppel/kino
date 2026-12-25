package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.AggregateRoot;

/** Zutrittsberechtigung für eine Vorstellung, wird beim Einlass gescannt. */
public class Kinokarte extends AggregateRoot {

    private final Kartennummer id;
    private final VorstellungId vorstellungId;
    private final String platz;
    private boolean entwertet;
    private boolean gesperrt;

    private Kinokarte(Kartennummer id, VorstellungId vorstellungId, String platz, boolean entwertet, boolean gesperrt) {
        this.id = id;
        this.vorstellungId = vorstellungId;
        this.platz = platz;
        this.entwertet = entwertet;
        this.gesperrt = gesperrt;
    }

    /** Command KinokarteBereitstellen. */
    public static Kinokarte kinokarteBereitstellen(Kartennummer id, VorstellungId vorstellungId, String platz) {
        Kinokarte kinokarte = new Kinokarte(id, vorstellungId, platz, false, false);
        kinokarte.registriere(new KinokarteBereitgestellt(id));
        return kinokarte;
    }

    public static Kinokarte rekonstituieren(Kartennummer id, VorstellungId vorstellungId, String platz,
            boolean entwertet, boolean gesperrt) {
        return new Kinokarte(id, vorstellungId, platz, entwertet, gesperrt);
    }

    /** Command KinokarteEntwerten. Der Einlasser hat einlassFuer gewählt, istEinlass sagt, ob dafür gerade Einlass ist. */
    public void kinokarteEntwerten(VorstellungId einlassFuer, boolean istEinlass) {
        pruefeNichtGesperrt();
        pruefeVorstellung(einlassFuer);
        pruefeNichtEntwertet();
        pruefeEinlass(istEinlass);
        entwertet = true;
        registriere(new KinokarteEntwertet(id));
    }

    /** Command KinokarteSperren: Die Kinokarte wurde zurückgegeben. */
    public void kinokarteSperren() {
        gesperrt = true;
        registriere(new KinokarteWurdeGesperrt(id));
    }

    /** INV-1: Eine Kinokarte wird höchstens einmal entwertet. */
    private void pruefeNichtEntwertet() {
        if (entwertet) {
            throw new KinokarteBereitsEntwertet();
        }
    }

    /** INV-2: Eine Kinokarte gilt nur für ihre Vorstellung. */
    private void pruefeVorstellung(VorstellungId einlassFuer) {
        if (!vorstellungId.equals(einlassFuer)) {
            throw new FalscheVorstellung();
        }
    }

    /** INV-3: Eine gesperrte Kinokarte erhält keinen Zutritt. */
    private void pruefeNichtGesperrt() {
        if (gesperrt) {
            throw new KinokarteGesperrt();
        }
    }

    /** INV-4: Zutritt gibt es nur während des Einlasses der Vorstellung. */
    private static void pruefeEinlass(boolean istEinlass) {
        if (!istEinlass) {
            throw new KeinEinlass();
        }
    }

    public Kartennummer id() {
        return id;
    }

    public VorstellungId vorstellungId() {
        return vorstellungId;
    }

    public String platz() {
        return platz;
    }

    public boolean entwertet() {
        return entwertet;
    }

    public boolean gesperrt() {
        return gesperrt;
    }
}
