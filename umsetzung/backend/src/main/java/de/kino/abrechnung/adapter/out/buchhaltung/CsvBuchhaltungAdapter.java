package de.kino.abrechnung.adapter.out.buchhaltung;

import de.kino.abrechnung.application.port.out.Buchhaltung;
import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.shared.domain.Ortszeit;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Übergibt die Wochenabrechnung wie bisher als CSV-Datei, eine je Kinowoche. */
@Component
class CsvBuchhaltungAdapter implements Buchhaltung {

    private static final String KOPF = "Vorstellung;Titel;Beginn;Verkaufte Kinokarten;Einnahmen;Währung\n";

    private final Path verzeichnis;

    CsvBuchhaltungAdapter(@Value("${kino.buchhaltung.verzeichnis}") Path verzeichnis) {
        this.verzeichnis = verzeichnis;
    }

    @Override
    public void einnahmenVerbuchen(LocalDate ersterTag, List<Abrechnungsposition> positionen) {
        try {
            Files.createDirectories(verzeichnis);
            Files.writeString(verzeichnis.resolve("wochenabrechnung-" + ersterTag + ".csv"),
                    KOPF + positionen.stream().map(CsvBuchhaltungAdapter::zeile).collect(Collectors.joining()));
        } catch (IOException e) {
            throw new UncheckedIOException("Die Wochenabrechnung konnte nicht übergeben werden", e);
        }
    }

    private static String zeile(Abrechnungsposition p) {
        return String.join(";", p.vorstellungId().value().toString(), text(p.titel()),
                p.beginn().atZone(Ortszeit.ZONE).toLocalDateTime().toString(), String.valueOf(p.verkaufteKinokarten()),
                p.einnahmen().betrag().toPlainString().replace('.', ','), p.einnahmen().waehrung()) + "\n";
    }

    /** Titel sind Freitext. Der Apostroph verhindert, dass eine Tabellenkalkulation sie als Formel ausführt. */
    private static String text(String titel) {
        String sicher = titel.matches("(?s)[=+\\-@\\t\\r].*") ? "'" + titel : titel;
        return '"' + sicher.replace("\"", "\"\"") + '"';
    }
}
