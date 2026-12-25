package de.kino.saalbetrieb.adapter.in.event;

import de.kino.kartenverkauf.api.KinokartenVerkauft;
import de.kino.kartenverkauf.api.KinokartenZurueckgegeben;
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
import de.kino.shared.adapter.event.Einzeln;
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
import org.springframework.transaction.event.TransactionalEventListener;

@Component
class ProgrammUndVerkaeufeListener {

    private final ProgrammUndVerkaeufeUebernehmen uebernahme;

    ProgrammUndVerkaeufeListener(ProgrammUndVerkaeufeUebernehmen uebernahme) {
        this.uebernahme = uebernahme;
    }

    /** Eine Vorstellung gehört zu dem Tag, an dem sie beginnt. */
    @TransactionalEventListener
    void wochenplanFreigegeben(WochenplanFreigegeben event) {
        Map<SaalUndTag, List<FreigegebeneVorstellung>> gruppen = event.vorstellungen().stream().collect(
                Collectors.groupingBy(v -> new SaalUndTag(v.saalId(), Ortszeit.tagVon(v.beginn())),
                        LinkedHashMap::new, Collectors.toList()));
        Einzeln.uebernimm(gruppen.keySet(), gruppe -> {
            List<FreigegebeneVorstellung> vorstellungen = gruppen.get(gruppe);
            uebernahme.tagesablaufErstellen(new TagesablaufErstellenCommand(
                    new SaalId(gruppe.saalId()), vorstellungen.getFirst().saalName(), gruppe.tag(),
                    vorstellungen.stream().flatMap(v -> ablaufpunkte(v).stream()).toList()));
        });
    }

    @TransactionalEventListener
    void zusatzvorstellungGeplant(ZusatzvorstellungGeplant event) {
        FreigegebeneVorstellung v = event.vorstellung();
        uebernahme.vorstellungErgaenzen(new VorstellungErgaenzenCommand(new SaalId(v.saalId()), v.saalName(),
                Ortszeit.tagVon(v.beginn()), ablaufpunkte(v)));
    }

    @TransactionalEventListener
    void vorstellungAbgesetzt(VorstellungAbgesetzt event) {
        uebernahme.vorstellungStreichen(new VorstellungStreichenCommand(new VorstellungId(event.vorstellungId())));
    }

    @TransactionalEventListener
    void kinokartenVerkauft(KinokartenVerkauft event) {
        Einzeln.uebernimm(event.kinokarten(), k -> uebernahme.kinokarteBereitstellen(new KinokarteBereitstellenCommand(
                new Kartennummer(k.kartennummer()), new VorstellungId(event.vorstellungId()),
                "Reihe " + k.reihe() + ", Platz " + k.nummer())));
    }

    @TransactionalEventListener
    void kinokartenZurueckgegeben(KinokartenZurueckgegeben event) {
        Einzeln.uebernimm(event.kinokarten(), k ->
                uebernahme.kinokarteSperren(new KinokarteSperrenCommand(new Kartennummer(k.kartennummer()))));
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
