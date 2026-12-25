package de.kino.programm.domain.model;

import de.kino.programm.domain.service.Planveroeffentlichung;
import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.Ortszeit;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Stream;

/** Alle Vorstellungen einer Kinowoche, sieben Kalendertage von Donnerstag bis Mittwoch. */
public class Wochenplan extends AggregateRoot {

    private static final int TAGE = 7;
    private static final Duration HOECHSTE_DAUER = Duration.ofHours(24);

    private final WochenplanId id;
    private final LocalDate ersterTag;
    private WochenplanStatus status;
    private final List<Vorstellung> vorstellungen;

    private Wochenplan(WochenplanId id, LocalDate ersterTag, WochenplanStatus status, List<Vorstellung> vorstellungen) {
        this.id = id;
        this.ersterTag = ersterTag;
        this.status = status;
        this.vorstellungen = new ArrayList<>(vorstellungen);
    }

    /** Command WochenplanAnlegen. */
    public static Wochenplan wochenplanAnlegen(LocalDate ersterTag) {
        pruefeErsterTag(ersterTag);
        Wochenplan plan = new Wochenplan(WochenplanId.neu(), ersterTag, WochenplanStatus.ENTWURF, List.of());
        plan.registriere(new WochenplanAngelegt(plan.id, ersterTag));
        return plan;
    }

    public static Wochenplan rekonstituieren(WochenplanId id, LocalDate ersterTag, WochenplanStatus status,
            List<Vorstellung> vorstellungen) {
        return new Wochenplan(id, ersterTag, status, vorstellungen);
    }

    /** Command VorstellungPlanen. INV-6 und INV-11 stellt die Vorstellungsplanung her. */
    public VorstellungId vorstellungPlanen(Vorstellung neue, List<Belegung> belegungenDerNachbarn) {
        pruefeEntwurf();
        pruefeVorstellung(neue, belegungenDerNachbarn);
        vorstellungen.add(neue);
        registriere(new VorstellungGeplant(id, neue.id()));
        return neue.id();
    }

    /** Command VorstellungEntfernen. */
    public void vorstellungEntfernen(VorstellungId vorstellungId) {
        pruefeEntwurf();
        vorstellungen.remove(finde(vorstellungId));
        registriere(new VorstellungEntfernt(id, vorstellungId));
    }

    /** Command WochenplanFreigeben. Prüft auch die Übergänge zu den Nachbarwochen erneut. */
    public void wochenplanFreigeben(List<Belegung> belegungenDerNachbarn, Planveroeffentlichung veroeffentlichung) {
        pruefeFreigabe();
        for (Vorstellung vorstellung : vorstellungen) {
            pruefeSaalFrei(vorstellung, belegungenDerNachbarn);
        }
        // INV-10: Jede Vorstellung hält die Saalgröße fest, mit der sie veröffentlicht wird.
        vorstellungen.replaceAll(v -> v.veroeffentlichtMit(veroeffentlichung.saalgroesse(v)));
        status = WochenplanStatus.FREIGEGEBEN;
        registriere(new WochenplanFreigegeben(id, ersterTag,
                vorstellungen.stream().map(veroeffentlichung::stelleZusammen).toList()));
    }

    /** Command VorstellungAbsetzen. */
    public void vorstellungAbsetzen(VorstellungId vorstellungId, Instant jetzt) {
        pruefeFreigegeben();
        Vorstellung vorstellung = finde(vorstellungId);
        pruefeAbsetzbar(vorstellung, jetzt);
        absetzen(vorstellung, Absetzungsgrund.KINOMANAGER);
    }

    /** Command VorstellungenWegenUmbauAbsetzen: alle, die noch mit einer älteren Bestuhlung veröffentlicht sind. */
    public void vorstellungenWegenUmbauAbsetzen(SaalId saalId, LocalDate umbauAb, Instant jetzt) {
        if (status != WochenplanStatus.FREIGEGEBEN) {
            return;
        }
        Predicate<Vorstellung> betroffen = v -> v.saalId().equals(saalId)
                && !v.istAbgesetzt()
                && jetzt.isBefore(v.beginn())
                && !v.tag().isBefore(umbauAb)
                && v.saalgroesse().gueltigAb().isBefore(umbauAb);
        vorstellungen.stream().filter(betroffen).toList().forEach(v -> absetzen(v, Absetzungsgrund.SAALUMBAU));
    }

    /** Command ZusatzvorstellungPlanen: sofort verbindlicher Ersatz. */
    public VorstellungId zusatzvorstellungPlanen(Vorstellung neue, List<Belegung> belegungenDerNachbarn,
            Planveroeffentlichung veroeffentlichung, Instant jetzt) {
        pruefeFreigegeben();
        pruefeErsatzMoeglich();
        pruefeVorstellung(neue, belegungenDerNachbarn);
        pruefeZukunft(neue, jetzt);
        Vorstellung veroeffentlicht = neue.alsZusatzvorstellung().veroeffentlichtMit(veroeffentlichung.saalgroesse(neue));
        vorstellungen.add(veroeffentlicht);
        registriere(new ZusatzvorstellungGeplant(veroeffentlichung.stelleZusammen(veroeffentlicht)));
        return veroeffentlicht.id();
    }

    /** So viele Zusatzvorstellungen sind noch möglich (INV-13). */
    public long offenerErsatz() {
        long wegenUmbau = vorstellungen.stream().filter(v -> v.absetzungsgrund() == Absetzungsgrund.SAALUMBAU).count();
        return Math.max(0, wegenUmbau - vorstellungen.stream().filter(Vorstellung::zusatzvorstellung).count());
    }

    private void pruefeVorstellung(Vorstellung neue, List<Belegung> belegungenDerNachbarn) {
        pruefeInnerhalbDerKinowoche(neue);
        pruefeDauer(Duration.between(neue.beginn(), neue.ende()));
        pruefeKartenpreis(neue);
        pruefeSaalFrei(neue, belegungenDerNachbarn);
    }

    /** INV-1: Nicht abgesetzte Vorstellungen im selben Saal überschneiden sich nicht. */
    private void pruefeSaalFrei(Vorstellung vorstellung, List<Belegung> belegungenDerNachbarn) {
        Stream<Belegung> eigene = vorstellungen.stream()
                .filter(v -> !v.id().equals(vorstellung.id()) && !v.istAbgesetzt())
                .map(Vorstellung::belegung);
        if (Stream.concat(eigene, belegungenDerNachbarn.stream()).anyMatch(vorstellung.belegung()::ueberschneidet)) {
            throw new SaalBelegt();
        }
    }

    /** INV-2: Jede Vorstellung beginnt innerhalb der Kinowoche des Wochenplans. */
    private void pruefeInnerhalbDerKinowoche(Vorstellung vorstellung) {
        LocalDate tag = vorstellung.tag();
        if (tag.isBefore(ersterTag) || !tag.isBefore(ersterTag.plusDays(TAGE))) {
            throw new BeginnAusserhalbDerKinowoche();
        }
    }

    /** INV-3: Im ENTWURF werden Vorstellungen geplant und entfernt. */
    private void pruefeEntwurf() {
        if (status != WochenplanStatus.ENTWURF) {
            throw new WochenplanBereitsFreigegeben();
        }
    }

    /** INV-3, INV-5: Abgesetzt und ersetzt wird nur in einem freigegebenen Wochenplan. */
    private void pruefeFreigegeben() {
        if (status != WochenplanStatus.FREIGEGEBEN) {
            throw new WochenplanNichtFreigegeben();
        }
    }

    /** INV-4: Freigegeben wird nur ein ENTWURF mit mindestens einer Vorstellung. */
    private void pruefeFreigabe() {
        pruefeEntwurf();
        if (vorstellungen.isEmpty()) {
            throw new WochenplanLeer();
        }
    }

    /** INV-5: Abgesetzt wird nur eine noch nicht abgesetzte Vorstellung und nur vor ihrem Beginn. */
    private static void pruefeAbsetzbar(Vorstellung vorstellung, Instant jetzt) {
        if (vorstellung.istAbgesetzt()) {
            throw new VorstellungBereitsAbgesetzt();
        }
        if (!jetzt.isBefore(vorstellung.beginn())) {
            throw new VorstellungBereitsBegonnen();
        }
    }

    /** INV-7: FILMVORSTELLUNG und KONZERT haben einen Kartenpreis, geschlossene Veranstaltungen haben keinen. */
    private static void pruefeKartenpreis(Vorstellung vorstellung) {
        if (vorstellung.art().oeffentlich() && vorstellung.kartenpreis() == null) {
            throw new KartenpreisFehlt();
        }
        if (!vorstellung.art().oeffentlich() && vorstellung.kartenpreis() != null) {
            throw new KartenpreisUnzulaessig();
        }
    }

    /** INV-8: Eine Vorstellung dauert länger als null und höchstens 24 Stunden. */
    public static void pruefeDauer(Duration dauer) {
        if (!dauer.isPositive() || dauer.compareTo(HOECHSTE_DAUER) > 0) {
            throw new UngueltigeDauer();
        }
    }

    /** INV-9: Der erste Tag ist ein Donnerstag. */
    private static void pruefeErsterTag(LocalDate ersterTag) {
        if (ersterTag.getDayOfWeek() != DayOfWeek.THURSDAY) {
            throw new KinowocheBeginntNichtAmDonnerstag();
        }
    }

    /** INV-12: Eine Zusatzvorstellung beginnt in der Zukunft, wenn sie geplant wird. */
    private static void pruefeZukunft(Vorstellung vorstellung, Instant jetzt) {
        if (!vorstellung.beginn().isAfter(jetzt)) {
            throw new BeginnNichtInDerZukunft();
        }
    }

    /** INV-13: Höchstens so viele Zusatzvorstellungen, wie Vorstellungen wegen eines Saalumbaus abgesetzt wurden. */
    private void pruefeErsatzMoeglich() {
        if (offenerErsatz() == 0) {
            throw new KeinErsatzMoeglich();
        }
    }

    private void absetzen(Vorstellung vorstellung, Absetzungsgrund grund) {
        vorstellungen.set(vorstellungen.indexOf(vorstellung), vorstellung.abgesetztWegen(grund));
        registriere(new VorstellungAbgesetzt(vorstellung.id()));
    }

    private Vorstellung finde(VorstellungId vorstellungId) {
        return vorstellungen.stream().filter(v -> v.id().equals(vorstellungId)).findFirst()
                .orElseThrow(VorstellungUnbekannt::new);
    }

    public WochenplanId id() {
        return id;
    }

    public LocalDate ersterTag() {
        return ersterTag;
    }

    public WochenplanStatus status() {
        return status;
    }

    public List<Vorstellung> vorstellungen() {
        return List.copyOf(vorstellungen);
    }
}
