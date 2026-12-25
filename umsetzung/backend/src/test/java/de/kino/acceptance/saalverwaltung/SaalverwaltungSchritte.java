package de.kino.acceptance.saalverwaltung;

import static de.kino.Zeiten.tag;
import static org.assertj.core.api.Assertions.assertThat;

import de.kino.acceptance.Ablauf;
import de.kino.saalverwaltung.application.port.in.SaalEinrichtenCommand;
import de.kino.saalverwaltung.application.port.in.SaalUebersicht;
import de.kino.saalverwaltung.application.port.in.SaalUmbauenCommand;
import de.kino.saalverwaltung.application.port.in.SaeleAnzeigenQuery;
import de.kino.saalverwaltung.application.port.in.SaeleVerwalten;
import de.kino.saalverwaltung.application.service.InMemorySaalRepository;
import de.kino.saalverwaltung.application.service.SaeleVerwaltenService;
import de.kino.saalverwaltung.domain.model.Reihe;
import de.kino.saalverwaltung.domain.model.Saalplan;
import io.cucumber.java.de.Angenommen;
import io.cucumber.java.de.Dann;
import io.cucumber.java.de.Wenn;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

public class SaalverwaltungSchritte {

    private final Ablauf ablauf;
    private final SaeleVerwalten saeleVerwalten =
            new SaeleVerwaltenService(new InMemorySaalRepository(), events -> { });
    private List<SaalUebersicht> gesehen;

    public SaalverwaltungSchritte(Ablauf ablauf) {
        this.ablauf = ablauf;
    }

    @Angenommen("der Saal {string} ist mit {int} Reihen zu {int} Plätzen ab {string} eingerichtet")
    @Wenn("der Kinoadmin den Saal {string} mit {int} Reihen zu {int} Plätzen ab {string} einrichtet")
    public void einrichten(String name, int reihen, int plaetze, String ab) {
        ablauf.versuche(() -> saeleVerwalten.saalEinrichten(
                new SaalEinrichtenCommand(name, saalplan(1, reihen, plaetze), tag(ab))));
    }

    @Wenn("der Kinoadmin den Saal {string} ab {string} auf die Reihen {int} bis {int} zu {int} Plätzen umbaut")
    public void umbauen(String name, String ab, int erste, int letzte, int plaetze) {
        ablauf.versuche(() -> saeleVerwalten.saalUmbauen(
                new SaalUmbauenCommand(saal(name).saalId(), saalplan(erste, letzte, plaetze), tag(ab))));
    }

    @Wenn("der Kinoadmin die Säle ansieht")
    public void ansehen() {
        gesehen = saele();
    }

    @Dann("sieht er die eingerichteten Säle {string}")
    public void sieht(String erwartet) {
        assertThat(gesehen.stream().map(SaalUebersicht::name).collect(Collectors.joining(", "))).isEqualTo(erwartet);
    }

    @Dann("hat der Saal {string} ab {string} eine Bestuhlung mit {int} Reihen und {int} Plätzen")
    public void hatBestuhlung(String name, String ab, int reihen, int plaetze) {
        assertThat(ablauf.fehler).isNull();
        assertThat(saal(name).bestuhlungen()).filteredOn(b -> b.gueltigAb().equals(tag(ab))).singleElement()
                .satisfies(b -> {
                    assertThat(b.saalplan().reihen()).hasSize(reihen);
                    assertThat(b.saalplan().reihen().stream().mapToLong(Reihe::anzahlPlaetze).sum()).isEqualTo(plaetze);
                });
    }

    private List<SaalUebersicht> saele() {
        return saeleVerwalten.saeleAnzeigen(new SaeleAnzeigenQuery());
    }

    private SaalUebersicht saal(String name) {
        return saele().stream().filter(s -> s.name().equals(name)).findFirst().orElseThrow();
    }

    private static Saalplan saalplan(int erste, int letzte, int plaetze) {
        return new Saalplan(IntStream.rangeClosed(erste, letzte)
                .mapToObj(nummer -> new Reihe(String.valueOf(nummer), plaetze)).toList());
    }
}
