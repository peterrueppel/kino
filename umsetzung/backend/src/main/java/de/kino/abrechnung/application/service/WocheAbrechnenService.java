package de.kino.abrechnung.application.service;

import de.kino.abrechnung.application.port.in.WocheAbrechnen;
import de.kino.abrechnung.application.port.in.WochenabrechnungErstellenCommand;
import de.kino.abrechnung.application.port.out.Buchhaltung;
import de.kino.abrechnung.application.port.out.VorstellungsabrechnungRepository;
import de.kino.abrechnung.application.port.out.WochenabrechnungRepository;
import de.kino.abrechnung.domain.model.Abrechnungsposition;
import de.kino.abrechnung.domain.model.VorstellungId;
import de.kino.abrechnung.domain.model.Wochenabrechnung;
import de.kino.abrechnung.domain.model.WochenabrechnungId;
import de.kino.abrechnung.domain.service.Wochenabschluss;
import de.kino.shared.domain.Ortszeit;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WocheAbrechnenService implements WocheAbrechnen {

    private static final int TAGE_BIS_ZUM_LETZTEN = 6;

    private final VorstellungsabrechnungRepository vorstellungsabrechnungen;
    private final WochenabrechnungRepository wochenabrechnungen;
    private final Buchhaltung buchhaltung;
    private final Clock uhr;
    private final Wochenabschluss wochenabschluss = new Wochenabschluss();

    public WocheAbrechnenService(VorstellungsabrechnungRepository vorstellungsabrechnungen,
            WochenabrechnungRepository wochenabrechnungen, Buchhaltung buchhaltung, Clock uhr) {
        this.vorstellungsabrechnungen = vorstellungsabrechnungen;
        this.wochenabrechnungen = wochenabrechnungen;
        this.buchhaltung = buchhaltung;
        this.uhr = uhr;
    }

    /** Scheitert die Übergabe an die Buchhaltung, entsteht keine Wochenabrechnung und der Kinoadmin kann es wiederholen. */
    @Override
    @Transactional
    public WochenabrechnungId wochenabrechnungErstellen(WochenabrechnungErstellenCommand command) {
        LocalDate ersterTag = command.ersterTag();
        List<Abrechnungsposition> positionen =
                Stream.concat(positionenDerWoche(ersterTag).stream(), aenderungenFruehererWochen().stream()).toList();
        Wochenabrechnung abrechnung =
                Wochenabrechnung.wochenabrechnungErstellen(ersterTag, positionen, Ortszeit.tagVon(uhr.instant()));
        wochenabschluss.pruefeNichtAbgerechnet(wochenabrechnungen.findeZuErstemTag(ersterTag));
        wochenabrechnungen.speichere(abrechnung);
        buchhaltung.einnahmenVerbuchen(ersterTag, positionen);
        return abrechnung.id();
    }

    private List<Abrechnungsposition> positionenDerWoche(LocalDate ersterTag) {
        return wochenabschluss.positionen(
                vorstellungsabrechnungen.findeImZeitraum(ersterTag, ersterTag.plusDays(TAGE_BIS_ZUM_LETZTEN)).stream()
                        .map(vorstellungsabrechnungen::finde)
                        .flatMap(Optional::stream)
                        .toList());
    }

    /**
     * Erst sperrt das Laden die Vorstellungsabrechnung, dann werden ihre bisherigen Positionen gelesen. Zwei gleichzeitige
     * Wochenabrechnungen ziehen dieselbe Rückgabe so nicht beide ab.
     */
    private List<Abrechnungsposition> aenderungenFruehererWochen() {
        return vorstellungsabrechnungen.findeSeitAbrechnungGeaenderte().stream()
                .map(vorstellungsabrechnungen::finde)
                .flatMap(Optional::stream)
                .map(stand -> wochenabschluss.aenderungSeit(bisherigeZu(stand.id()), stand))
                .flatMap(Optional::stream)
                .toList();
    }

    private List<Wochenabrechnung> bisherigeZu(VorstellungId vorstellungId) {
        return wochenabrechnungen.findeZuVorstellung(vorstellungId).stream()
                .map(wochenabrechnungen::finde)
                .flatMap(Optional::stream)
                .toList();
    }
}
