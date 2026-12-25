package de.kino.shared.adapter.anmeldung;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.WebAuthenticationDetails;

/**
 * Sperrt nach 5 Fehlversuchen für eine Minute, je Benutzername und Adresse. Fremde können so niemanden aussperren.
 * Gezählt wird vor der Prüfung, damit gleichzeitige Versuche nicht durchrutschen.
 */
class Anmeldesperre implements AuthenticationProvider {

    static final int VERSUCHE = 5;
    static final Duration DAUER = Duration.ofMinutes(1);

    private final AuthenticationProvider pruefung;
    private final Clock uhr;
    private final Map<String, Versuche> versuche = new ConcurrentHashMap<>();

    Anmeldesperre(AuthenticationProvider pruefung, Clock uhr) {
        this.pruefung = pruefung;
        this.uhr = uhr;
    }

    @Override
    public Authentication authenticate(Authentication anmeldung) {
        Instant jetzt = uhr.instant();
        versuche.values().removeIf(v -> !v.bis.isAfter(jetzt));
        String wer = anmeldung.getName().toLowerCase(Locale.ROOT) + "|"
                + (anmeldung.getDetails() instanceof WebAuthenticationDetails d ? d.getRemoteAddress() : "");
        Versuche stand = versuche.compute(wer, (schluessel, bisher) ->
                bisher == null ? new Versuche(1, jetzt.plus(DAUER))
                        : bisher.anzahl > VERSUCHE ? bisher
                        : new Versuche(bisher.anzahl + 1, jetzt.plus(DAUER)));
        if (stand.anzahl > VERSUCHE) {
            throw new LockedException("Zu viele Fehlversuche");
        }
        Authentication angemeldet = pruefung.authenticate(anmeldung);
        versuche.remove(wer);
        return angemeldet;
    }

    @Override
    public boolean supports(Class<?> art) {
        return pruefung.supports(art);
    }

    private record Versuche(int anzahl, Instant bis) {
    }
}
