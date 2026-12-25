package de.kino.shared.adapter.anmeldung;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

class AnmeldesperreTest {

    private final Clock uhr = Mockito.mock(Clock.class);
    private Instant jetzt = Instant.parse("2027-01-04T11:00:00Z");
    private final AuthenticationProvider pruefung = Mockito.mock(AuthenticationProvider.class);
    private final Anmeldesperre sperre = new Anmeldesperre(pruefung, uhr);

    AnmeldesperreTest() {
        Mockito.when(uhr.instant()).thenAnswer(aufruf -> jetzt);
        Mockito.when(uhr.getZone()).thenReturn(ZoneOffset.UTC);
        Mockito.when(pruefung.authenticate(Mockito.any())).thenAnswer(aufruf -> {
            Authentication wer = aufruf.getArgument(0);
            if (!"richtig".equals(wer.getCredentials())) {
                throw new BadCredentialsException("falsch");
            }
            return wer;
        });
    }

    @Test
    void nachFuenfFehlversuchenHilftFuerEineMinuteAuchDasRichtigePasswortNicht() {
        scheitere(5);
        assertThatThrownBy(() -> melde("KASSE", "richtig")).isInstanceOf(LockedException.class);
        assertThat(melde("einlass", "richtig")).as("andere sind nicht gesperrt").isNotNull();

        jetzt = jetzt.plusSeconds(59);
        assertThatThrownBy(() -> melde("kasse", "richtig")).isInstanceOf(LockedException.class);
        jetzt = jetzt.plusSeconds(1);
        assertThat(melde("kasse", "richtig")).as("Versuche während der Sperre verlängern sie nicht").isNotNull();
    }

    @Test
    void eineErfolgreicheAnmeldungSetztDieZaehlungZurueck() {
        scheitere(4);
        assertThat(melde("kasse", "richtig")).isNotNull();
        scheitere(4);
        assertThat(melde("kasse", "richtig")).isNotNull();
    }

    private void scheitere(int anzahl) {
        for (int i = 0; i < anzahl; i++) {
            assertThatThrownBy(() -> melde("kasse", "falsch")).isInstanceOf(BadCredentialsException.class);
        }
    }

    private Authentication melde(String name, String passwort) {
        return sperre.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(name, passwort));
    }
}
