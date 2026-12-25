package de.kino.saalverwaltung.domain.model;

import de.kino.shared.domain.ValidationException;
import java.util.List;

/** Die Reihen eines Saals. Die Zählung muss nicht bei 1 beginnen. */
public record Saalplan(List<Reihe> reihen) {

    public Saalplan {
        if (reihen == null || reihen.isEmpty()) {
            throw new ValidationException("Ein Saalplan hat mindestens eine Reihe");
        }
        reihen = List.copyOf(reihen);
        if (reihen.stream().map(Reihe::bezeichnung).distinct().count() < reihen.size()) {
            throw new ValidationException("Reihenbezeichnungen sind eindeutig");
        }
    }
}
