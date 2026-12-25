package de.kino.saalbetrieb.application.port.in;

import de.kino.saalbetrieb.domain.model.Kartennummer;

public record KinokarteSperrenCommand(Kartennummer kartennummer) {
}
