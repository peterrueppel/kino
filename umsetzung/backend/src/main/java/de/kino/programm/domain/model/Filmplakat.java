package de.kino.programm.domain.model;

import de.kino.shared.domain.ValidationException;
import java.net.URI;
import java.net.URISyntaxException;

/** Bild, mit dem ein Film beworben wird. Festgehalten wird nur, wo es im Internet liegt. */
public record Filmplakat(String adresse) {

    private static final int HOECHSTE_LAENGE = 2000;

    public Filmplakat {
        if (adresse == null || adresse.length() > HOECHSTE_LAENGE || !istVollstaendigeHttpsAdresse(adresse)) {
            throw new ValidationException(
                    "Ein Filmplakat hat eine vollständige https-Adresse mit höchstens 2000 Zeichen");
        }
    }

    private static boolean istVollstaendigeHttpsAdresse(String adresse) {
        try {
            URI uri = new URI(adresse);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null;
        } catch (URISyntaxException e) {
            return false;
        }
    }
}
