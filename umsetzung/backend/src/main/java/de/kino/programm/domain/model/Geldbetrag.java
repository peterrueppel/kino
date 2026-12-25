package de.kino.programm.domain.model;

import de.kino.shared.domain.ValidationException;
import java.math.BigDecimal;

public record Geldbetrag(BigDecimal betrag, String waehrung) {

    public Geldbetrag {
        if (betrag == null || betrag.signum() < 0 || betrag.stripTrailingZeros().scale() > 2) {
            throw new ValidationException("Ein Geldbetrag ist nicht negativ und hat höchstens zwei Nachkommastellen");
        }
        if (!"EUR".equals(waehrung)) {
            throw new ValidationException("Die Währung ist EUR");
        }
        betrag = betrag.setScale(2);
    }
}
