package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.WochenabrechnungId;

/** Driving Port für den Akteur Kinoadmin. */
public interface WocheAbrechnen {

    WochenabrechnungId wochenabrechnungErstellen(WochenabrechnungErstellenCommand command);
}
