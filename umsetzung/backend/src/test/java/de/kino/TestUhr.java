package de.kino;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

/** Uhr, die auf einem gestellten Zeitpunkt stehen bleibt. */
public class TestUhr extends Clock {

    public Instant jetzt = Zeiten.zeit("04.01.2027 12:00");

    @Override
    public Instant instant() {
        return jetzt;
    }

    @Override
    public ZoneId getZone() {
        return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
        throw new UnsupportedOperationException();
    }
}
