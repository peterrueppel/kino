package de.kino.programm.application.port.out;

import de.kino.programm.application.port.in.WochenplanAnsicht;

/** Übermittelt den freigegebenen Wochenplan an externe Werbung und Presse. */
public interface WochenplanVerteiler {

    void uebermitteln(WochenplanAnsicht wochenplan);
}
