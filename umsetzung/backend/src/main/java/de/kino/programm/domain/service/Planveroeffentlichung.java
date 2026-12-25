package de.kino.programm.domain.service;

import de.kino.programm.domain.model.FreigegebeneVorstellung;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.SaalAmTagNichtVerfuegbar;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
import de.kino.programm.domain.model.Vorstellung;
import java.util.Map;

/** Stellt eine Vorstellung für die Veröffentlichung zusammen. Name und Platzanzahl kommen aus dem Saal. */
public class Planveroeffentlichung {

    private final Map<SaalId, Saal> saele;

    public Planveroeffentlichung(Map<SaalId, Saal> saele) {
        this.saele = Map.copyOf(saele);
    }

    /** Es zählt die Saalgröße am Tag des Beginns. */
    public Saalgroesse saalgroesse(Vorstellung vorstellung) {
        return saele.get(vorstellung.saalId()).groesseAm(vorstellung.tag()).orElseThrow(SaalAmTagNichtVerfuegbar::new);
    }

    public FreigegebeneVorstellung stelleZusammen(Vorstellung v) {
        return new FreigegebeneVorstellung(v.id(), v.art(), v.titel(), v.altersfreigabe(), v.saalId(),
                saele.get(v.saalId()).name(), v.saalgroesse().platzanzahl(), v.beginn(), v.ende(), v.werbung(),
                v.eisverkauf(), v.kartenpreis());
    }
}
