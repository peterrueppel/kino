package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.ValidationException;
import java.math.BigDecimal;

public record Geldbetrag(BigDecimal betrag, String waehrung) {

    public static final Geldbetrag NULL_EURO = new Geldbetrag(new BigDecimal("0.00"), "EUR");

    public Geldbetrag {
        if (betrag == null || waehrung == null) {
            throw new ValidationException("Ein Geldbetrag hat Betrag und Währung");
        }
    }

    public Geldbetrag plus(Geldbetrag anderer) {
        return new Geldbetrag(betrag.add(anderer.betrag), waehrung);
    }

    public Geldbetrag minus(Geldbetrag anderer) {
        return new Geldbetrag(betrag.subtract(anderer.betrag), waehrung);
    }
}
