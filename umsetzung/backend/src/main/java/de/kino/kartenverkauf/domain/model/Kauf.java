package de.kino.kartenverkauf.domain.model;

import java.time.Instant;

public record Kauf(Auftragsnummer auftragsnummer, Vertriebsweg vertriebsweg, Zahlungsart zahlungsart, EMail email, Geldbetrag gesamtpreis,
        Instant verkauftAm) {
}
