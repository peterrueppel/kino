package de.kino.kartenverkauf.domain.model;

import de.kino.shared.domain.ValidationException;
import java.util.regex.Pattern;

public record EMail(String adresse) {

    private static final int HOECHSTE_LAENGE = 254;
    private static final Pattern FORM = Pattern.compile("[^\\s@,;<>]+@[^\\s@,;<>.]+(\\.[^\\s@,;<>.]+)+");

    public EMail {
        if (adresse == null || adresse.length() > HOECHSTE_LAENGE || !FORM.matcher(adresse).matches()) {
            throw new ValidationException("Die E-Mail-Adresse ist ungültig");
        }
    }
}
