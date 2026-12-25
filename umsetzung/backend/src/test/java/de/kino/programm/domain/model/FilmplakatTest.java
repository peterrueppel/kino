package de.kino.programm.domain.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.kino.shared.domain.ValidationException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class FilmplakatTest {

    private static final String BEGINN = "https://filmplakate.example/";

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"http://filmplakate.example/a.jpg", "javascript:alert(1)", "/a.jpg", "https:///a.jpg",
            "https://filmplakate.example/mit leerzeichen.jpg"})
    void nurVollstaendigeHttpsAdressen(String adresse) {
        assertThatThrownBy(() -> new Filmplakat(adresse)).isInstanceOf(ValidationException.class);
    }

    @Test
    void hoechstens2000Zeichen() {
        String laengste = BEGINN + "a".repeat(2000 - BEGINN.length());
        assertThat(new Filmplakat(laengste).adresse()).isEqualTo(laengste);
        assertThatThrownBy(() -> new Filmplakat(laengste + "a")).isInstanceOf(ValidationException.class);
    }
}
