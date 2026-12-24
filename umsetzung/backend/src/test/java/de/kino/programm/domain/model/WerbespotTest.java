package de.kino.programm.domain.model;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.kino.shared.domain.ValidationException;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class WerbespotTest {

    @Test
    void leererTitelWirdAbgelehnt() {
        assertThatThrownBy(() -> new Werbespot(" ", Duration.ofMinutes(1)))
                .isInstanceOf(ValidationException.class);
    }

    @Test
    void nichtPositiveDauerWirdAbgelehnt() {
        assertThatThrownBy(() -> new Werbespot("Werbung", Duration.ZERO))
                .isInstanceOf(ValidationException.class);
    }
}
