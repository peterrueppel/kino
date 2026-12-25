package de.kino.shared.adapter.test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Nur für Systemtests: Uhr, die auf einem gestellten Zeitpunkt stehen bleibt. Ohne Zeitpunkt läuft sie wieder normal. */
@RestController
@Profile("e2e")
public class StellbareUhr extends Clock {

    private volatile Instant gestellt;

    @PostMapping("/test/uhr")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void stelle(@RequestBody Zeitpunkt zeitpunkt) {
        gestellt = zeitpunkt.jetzt();
    }

    @Override
    public Instant instant() {
        Instant jetzt = gestellt;
        return jetzt == null ? Instant.now() : jetzt;
    }

    @Override
    public ZoneId getZone() {
        return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
        throw new UnsupportedOperationException();
    }

    public record Zeitpunkt(Instant jetzt) {
    }
}
