package de.kino.abrechnung.domain.model;

import de.kino.shared.domain.Kennung;
import de.kino.shared.domain.ValidationException;
import java.util.UUID;

public record WochenabrechnungId(UUID value) implements Kennung {

    public WochenabrechnungId {
        if (value == null) {
            throw new ValidationException("Die WochenabrechnungId fehlt");
        }
    }

    public static WochenabrechnungId neu() {
        return new WochenabrechnungId(UUID.randomUUID());
    }
}
