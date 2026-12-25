package de.kino.kartenverkauf.domain.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class VorstellungTest {

    private static final Instant BEGINN = Instant.parse("2027-01-08T19:00:00Z");
    private static final Geldbetrag PREIS = new Geldbetrag(new BigDecimal("11.00"), "EUR");

    /** 0 und 100 gibt es nur, wenn sie genau stimmen, und 75 erst, wenn drei Viertel erreicht sind. */
    @ParameterizedTest
    @CsvSource({"0, 0", "1, 1", "149, 74", "150, 75", "199, 99", "200, 100"})
    void auslastungIstAbgerundet(int verkauft, long prozent) {
        assertThat(mitVerkauften(verkauft).auslastungProzent()).isEqualTo(prozent);
    }

    private static Vorstellung mitVerkauften(int anzahl) {
        Saalplan saalplan = new Saalplan(List.of(new Reihe("1", 200)));
        List<Kinokarte> kinokarten = saalplan.sitzplaetze().stream().limit(anzahl)
                .map(platz -> new Kinokarte(Kartennummer.neu(), Auftragsnummer.neu(), platz, PREIS, Kartenstatus.GUELTIG))
                .toList();
        return Vorstellung.rekonstituieren(VorstellungId.neu(), "Pulp Fiction", BEGINN, saalplan, PREIS, "Saal 1", null,
                Buchbarkeit.OFFEN, List.of(), List.of(), kinokarten);
    }
}
