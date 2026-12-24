package de.kino.shared.domain;

/** Eingabe verletzt die Regel eines Value Objects oder einer Identity. */
public class ValidationException extends RuntimeException {

    public ValidationException(String message) {
        super(message);
    }
}
