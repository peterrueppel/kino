package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.ValidationException;
import java.math.BigDecimal;

public record Geldbetrag(BigDecimal betrag, String waehrung) {

    public Geldbetrag {
        if (betrag == null || betrag.signum() < 0 || waehrung == null) {
            throw new ValidationException("Ein Geldbetrag ist nicht negativ und hat eine Währung");
        }
    }

    public Geldbetrag mal(int anzahl) {
        return new Geldbetrag(betrag.multiply(BigDecimal.valueOf(anzahl)), waehrung);
    }
}
