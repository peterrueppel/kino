package de.kino.saalbetrieb.domain.model;

import de.kino.shared.domain.AggregateRoot;
import de.kino.shared.domain.ValidationException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

/** Ablauf eines Tages in einem Saal. */
public class Tagesablauf extends AggregateRoot {

    private final TagesablaufId id;
    private final SaalId saalId;
    private final String saalName;
    private final LocalDate tag;
    private List<Ablaufpunkt> ablaufpunkte;

    private Tagesablauf(TagesablaufId id, SaalId saalId, String saalName, LocalDate tag, List<Ablaufpunkt> ablaufpunkte) {
        this.id = id;
        this.saalId = saalId;
        this.saalName = saalName;
        this.tag = tag;
        this.ablaufpunkte = ablaufpunkte;
    }

    /** Command TagesablaufErstellen. */
    public static Tagesablauf tagesablaufErstellen(SaalId saalId, String saalName, LocalDate tag,
            List<Ablaufpunkt> ablaufpunkte) {
        Tagesablauf ablauf = new Tagesablauf(TagesablaufId.neu(), saalId, saalName, tag, ohneUeberschneidung(ablaufpunkte));
        ablauf.registriere(new TagesablaufErstellt(ablauf.id));
        return ablauf;
    }

    public static Tagesablauf rekonstituieren(TagesablaufId id, SaalId saalId, String saalName, LocalDate tag,
            List<Ablaufpunkt> ablaufpunkte) {
        return new Tagesablauf(id, saalId, saalName, tag, List.copyOf(ablaufpunkte));
    }

    /** Command VorstellungErgaenzen: nimmt eine Zusatzvorstellung auf. */
    public void vorstellungErgaenzen(List<Ablaufpunkt> neue) {
        ablaufpunkte = ohneUeberschneidung(Stream.concat(ablaufpunkte.stream(), neue.stream()).toList());
        registriere(new VorstellungErgaenzt(id));
    }

    /** Command VorstellungStreichen. */
    public void vorstellungStreichen(VorstellungId vorstellungId) {
        ablaufpunkte = ablaufpunkte.stream().filter(punkt -> !punkt.vorstellungId().equals(vorstellungId)).toList();
        registriere(new VorstellungGestrichen(id, vorstellungId));
    }

    /** Je Vorstellung der Einlass, nach Beginn sortiert. */
    public List<Einlass> einlaesse() {
        return ablaufpunkte.stream()
                .filter(punkt -> punkt.art() == AblaufpunktArt.VERANSTALTUNG)
                .map(punkt -> Einlass.fuer(punkt, saalName, beginnDer(punkt.vorstellungId())))
                .toList();
    }

    /** Die Ablaufpunkte sind nach Beginn sortiert, der erste ist je nach Vorstellung Werbung, Eisverkauf oder Film. */
    private Instant beginnDer(VorstellungId vorstellungId) {
        return ablaufpunkte.stream().filter(punkt -> punkt.vorstellungId().equals(vorstellungId)).findFirst()
                .orElseThrow().beginn();
    }

    /** INV-1: Ablaufpunkte eines Tagesablaufs überschneiden sich nicht. Liefert sie nach Beginn sortiert. */
    private static List<Ablaufpunkt> ohneUeberschneidung(List<Ablaufpunkt> punkte) {
        List<Ablaufpunkt> sortiert = new ArrayList<>(punkte);
        sortiert.sort(Comparator.comparing(Ablaufpunkt::beginn));
        for (int i = 1; i < sortiert.size(); i++) {
            if (sortiert.get(i).beginn().isBefore(sortiert.get(i - 1).ende())) {
                throw new ValidationException("Ablaufpunkte überschneiden sich");
            }
        }
        return List.copyOf(sortiert);
    }

    public TagesablaufId id() {
        return id;
    }

    public SaalId saalId() {
        return saalId;
    }

    public String saalName() {
        return saalName;
    }

    public LocalDate tag() {
        return tag;
    }

    public List<Ablaufpunkt> ablaufpunkte() {
        return ablaufpunkte;
    }
}
