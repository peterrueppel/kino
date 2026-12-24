package de.kino.shared.domain;

import java.util.Locale;

/** Basis aller fachlichen Fehler. Der Klassenname ist der Fehlername aus dem Modell. */
public abstract class DomainException extends RuntimeException {

    protected DomainException(String message) {
        super(message);
    }

    /** Bounded Context, in dem der Fehler entsteht. */
    public abstract String kontext();

    /** Fehlername in kebab-case. */
    public String code() {
        return getClass().getSimpleName()
                .replaceAll("(?<=[a-z0-9])(?=[A-Z])", "-")
                .toLowerCase(Locale.ROOT);
    }
}
