package de.kino.acceptance;

import static org.assertj.core.api.Assertions.assertThat;

import de.kino.Zeiten;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;

public class AllgemeineSchritte {

    private final Ablauf ablauf;

    public AllgemeineSchritte(Ablauf ablauf) {
        this.ablauf = ablauf;
    }

    @Angenommen("es ist der {string}")
    public void esIst(String zeit) {
        ablauf.uhr.jetzt = Zeiten.zeit(zeit);
    }

    @Dann("wird der Vorgang mit {string} abgelehnt")
    public void wirdAbgelehnt(String fehler) {
        assertThat(ablauf.fehler).as("fachlicher Fehler").isNotNull();
        assertThat(ablauf.fehler.getClass().getSimpleName()).isEqualTo(fehler);
    }
}
