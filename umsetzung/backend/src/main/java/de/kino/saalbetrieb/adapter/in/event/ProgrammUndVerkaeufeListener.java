package de.kino.saalbetrieb.adapter.in.event;

import de.kino.kartenverkauf.api.KinokartenVerkauft;
import de.kino.kartenverkauf.api.KinokartenZurueckgegeben;
import de.kino.kartenverkauf.api.VerkaufteKinokarte;
import de.kino.programm.api.FreigegebeneVorstellung;
import de.kino.programm.api.VorstellungAbgesetzt;
import de.kino.programm.api.Werbespot;
import de.kino.programm.api.WochenplanFreigegeben;
import de.kino.programm.api.ZusatzvorstellungGeplant;
import de.kino.saalbetrieb.application.port.in.KinokarteBereitstellenCommand;
import de.kino.saalbetrieb.application.port.in.KinokarteSperrenCommand;
import de.kino.saalbetrieb.application.port.in.ProgrammUndVerkaeufeUebernehmen;
import de.kino.saalbetrieb.application.port.in.TagesablaufErstellenCommand;
import de.kino.saalbetrieb.application.port.in.VorstellungErgaenzenCommand;
import de.kino.saalbetrieb.application.port.in.VorstellungStreichenCommand;
import de.kino.saalbetrieb.domain.model.Ablaufpunkt;
import de.kino.saalbetrieb.domain.model.AblaufpunktArt;
import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import de.kino.shared.adapter.event.Empfaenge;
import de.kino.shared.adapter.event.Ereignisempfaenger;
import de.kino.shared.domain.Ortszeit;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
class ProgrammUndVerkaeufeListener implements Ereignisempfaenger {

    private final ProgrammUndVerkaeufeUebernehmen uebernahme;

    ProgrammUndVerkaeufeListener(ProgrammUndVerkaeufeUebernehmen uebernahme) {
        this.uebernahme = uebernahme;
    }

    @Override
    public Empfaenge empfaenge() {
        return Empfaenge.fuer("saalbetrieb")
                .jeTeil(WochenplanFreigegeben.class, ProgrammUndVerkaeufeListener::tagesablaeufe, uebernahme::tagesablaufErstellen)
                .von(ZusatzvorstellungGeplant.class, this::zusatzvorstellungGeplant)
                .von(VorstellungAbgesetzt.class, this::vorstellungAbgesetzt)
                .jeTeil(KinokartenVerkauft.class, ProgrammUndVerkaeufeListener::verkaufte, uebernahme::kinokarteBereitstellen)
                .jeTeil(KinokartenZurueckgegeben.class, KinokartenZurueckgegeben::kinokarten, this::sperre);
    }

    /** Eine Vorstellung gehört zu dem Tag, an dem sie beginnt. */
    private static List<TagesablaufErstellenCommand> tagesablaeufe(WochenplanFreigegeben event) {
        Map<SaalUndTag, List<FreigegebeneVorstellung>> gruppen = event.vorstellungen().stream().collect(
                Collectors.groupingBy(v -> new SaalUndTag(v.saalId(), Ortszeit.tagVon(v.beginn())),
                        LinkedHashMap::new, Collectors.toList()));
        return gruppen.entrySet().stream().map(gruppe -> new TagesablaufErstellenCommand(
                new SaalId(gruppe.getKey().saalId()), gruppe.getValue().getFirst().saalName(), gruppe.getKey().tag(),
                gruppe.getValue().stream().flatMap(v -> ablaufpunkte(v).stream()).toList())).toList();
    }

    private void zusatzvorstellungGeplant(ZusatzvorstellungGeplant event) {
        FreigegebeneVorstellung v = event.vorstellung();
        uebernahme.vorstellungErgaenzen(new VorstellungErgaenzenCommand(new SaalId(v.saalId()), v.saalName(),
                Ortszeit.tagVon(v.beginn()), ablaufpunkte(v)));
    }

    private void vorstellungAbgesetzt(VorstellungAbgesetzt event) {
        uebernahme.vorstellungStreichen(new VorstellungStreichenCommand(new VorstellungId(event.vorstellungId())));
    }

    private static List<KinokarteBereitstellenCommand> verkaufte(KinokartenVerkauft event) {
        return event.kinokarten().stream().map(k -> new KinokarteBereitstellenCommand(
                new Kartennummer(k.kartennummer()), new VorstellungId(event.vorstellungId()),
                "Reihe " + k.reihe() + ", Platz " + k.nummer())).toList();
    }

    private void sperre(VerkaufteKinokarte kinokarte) {
        uebernahme.kinokarteSperren(new KinokarteSperrenCommand(new Kartennummer(kinokarte.kartennummer())));
    }

    /** Werbung (falls vorhanden), Eisverkauf (falls angegeben) und Veranstaltung in dieser Reihenfolge ab beginn. */
    private static List<Ablaufpunkt> ablaufpunkte(FreigegebeneVorstellung v) {
        VorstellungId id = new VorstellungId(v.vorstellungId());
        boolean sonderveranstaltung = !"FILMVORSTELLUNG".equals(v.art());
        List<Ablaufpunkt> punkte = new ArrayList<>();
        Instant beginn = v.beginn();
        Duration werbung = v.werbung().stream().map(Werbespot::dauer).reduce(Duration.ZERO, Duration::plus);
        if (werbung.isPositive()) {
            punkte.add(new Ablaufpunkt(id, AblaufpunktArt.WERBUNG, "Werbung", beginn, beginn.plus(werbung),
                    sonderveranstaltung));
            beginn = beginn.plus(werbung);
        }
        if (v.eisverkauf() != null) {
            punkte.add(new Ablaufpunkt(id, AblaufpunktArt.EISVERKAUF, "Eisverkauf", beginn, beginn.plus(v.eisverkauf()),
                    sonderveranstaltung));
            beginn = beginn.plus(v.eisverkauf());
        }
        punkte.add(new Ablaufpunkt(id, AblaufpunktArt.VERANSTALTUNG, v.titel(), beginn, v.ende(), sonderveranstaltung));
        return punkte;
    }

    private record SaalUndTag(UUID saalId, LocalDate tag) {
    }
}
