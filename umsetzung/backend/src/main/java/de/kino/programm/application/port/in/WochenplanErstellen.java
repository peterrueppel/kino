package de.kino.programm.application.port.in;

import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.WochenplanId;
import java.util.List;

/** Driving Port für den Akteur Kinomanager. */
public interface WochenplanErstellen {

    FilmId filmAnlegen(FilmAnlegenCommand command);

    void filmKorrigieren(FilmKorrigierenCommand command);

    void verleihvorgabeErfassen(VerleihvorgabeErfassenCommand command);

    void werbungZuordnen(WerbungZuordnenCommand command);

    void filmplakatZuordnen(FilmplakatZuordnenCommand command);

    WochenplanId wochenplanAnlegen(WochenplanAnlegenCommand command);

    VorstellungId vorstellungPlanen(VorstellungPlanenCommand command);

    void vorstellungEntfernen(VorstellungEntfernenCommand command);

    void wochenplanFreigeben(WochenplanFreigebenCommand command);

    void vorstellungAbsetzen(VorstellungAbsetzenCommand command);

    VorstellungId zusatzvorstellungPlanen(ZusatzvorstellungPlanenCommand command);

    PlanungsAnsicht wochenplanungAnzeigen(WochenplanungAnzeigenQuery query);

    List<FilmAuswahl> filmeZurPlanungAnzeigen(FilmeZurPlanungAnzeigenQuery query);

    List<SaalAuswahl> saeleZurPlanungAnzeigen(SaeleZurPlanungAnzeigenQuery query);
}
