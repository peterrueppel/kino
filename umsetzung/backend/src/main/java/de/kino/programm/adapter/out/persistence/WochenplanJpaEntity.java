package de.kino.programm.adapter.out.persistence;

import de.kino.programm.domain.model.Absetzungsgrund;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Saalgroesse;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.Vorstellung;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.Werbespot;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanStatus;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "wochenplan")
class WochenplanJpaEntity {

    @Id
    private UUID id;

    /** Sichert ab, dass es je Kinowoche höchstens einen Wochenplan gibt. */
    @Column(nullable = false, unique = true)
    private LocalDate ersterTag;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WochenplanStatus status;

    @ElementCollection
    @CollectionTable(name = "wochenplan_vorstellung", joinColumns = @JoinColumn(name = "wochenplan_id"))
    @OrderColumn(name = "position")
    private List<VorstellungEmbeddable> vorstellungen = new ArrayList<>();

    /** Werbung aller Vorstellungen, je Vorstellung in ihrer Reihenfolge. */
    @ElementCollection
    @CollectionTable(name = "wochenplan_werbespot", joinColumns = @JoinColumn(name = "wochenplan_id"))
    @OrderColumn(name = "position")
    private List<VorstellungWerbespotEmbeddable> werbung = new ArrayList<>();

    protected WochenplanJpaEntity() {
    }

    static WochenplanJpaEntity von(Wochenplan wochenplan) {
        WochenplanJpaEntity entity = new WochenplanJpaEntity();
        entity.id = wochenplan.id().value();
        entity.ersterTag = wochenplan.ersterTag();
        entity.status = wochenplan.status();
        for (Vorstellung v : wochenplan.vorstellungen()) {
            entity.vorstellungen.add(VorstellungEmbeddable.von(v));
            v.werbung().forEach(w ->
                    entity.werbung.add(new VorstellungWerbespotEmbeddable(v.id().value(), w.titel(), w.dauer())));
        }
        return entity;
    }

    Wochenplan zuDomaene() {
        Map<UUID, List<Werbespot>> jeVorstellung = new HashMap<>();
        werbung.forEach(w -> jeVorstellung.computeIfAbsent(w.vorstellungId(), id -> new ArrayList<>())
                .add(new Werbespot(w.titel(), w.dauer())));
        return Wochenplan.rekonstituieren(new WochenplanId(id), ersterTag, status, vorstellungen.stream()
                .map(v -> v.zuDomaene(jeVorstellung.getOrDefault(v.vorstellungId(), List.of())))
                .toList());
    }

    UUID id() {
        return id;
    }

    @Embeddable
    record VorstellungWerbespotEmbeddable(UUID vorstellungId, @Column(length = 1_000_000) String titel, Duration dauer) {
    }

    @Embeddable
    record VorstellungEmbeddable(
            UUID vorstellungId,
            @Enumerated(EnumType.STRING) Veranstaltungsart art,
            UUID filmId,
            @Column(length = 1_000_000) String titel,
            @Enumerated(EnumType.STRING) Altersfreigabe altersfreigabe,
            Duration eisverkauf,
            UUID saalId,
            LocalDate saalgroesseGueltigAb,
            Long platzanzahl,
            Instant beginn,
            Instant ende,
            @Column(precision = 19, scale = 2) BigDecimal kartenpreis,
            String waehrung,
            boolean zusatzvorstellung,
            @Enumerated(EnumType.STRING) Absetzungsgrund absetzungsgrund,
            @Column(length = 2000) String filmplakatAdresse) {

        static VorstellungEmbeddable von(Vorstellung v) {
            return new VorstellungEmbeddable(v.id().value(), v.art(), v.filmId() == null ? null : v.filmId().value(),
                    v.titel(), v.altersfreigabe(), v.eisverkauf(), v.saalId().value(),
                    v.saalgroesse() == null ? null : v.saalgroesse().gueltigAb(),
                    v.saalgroesse() == null ? null : v.saalgroesse().platzanzahl(), v.beginn(), v.ende(),
                    v.kartenpreis() == null ? null : v.kartenpreis().betrag(),
                    v.kartenpreis() == null ? null : v.kartenpreis().waehrung(), v.zusatzvorstellung(),
                    v.absetzungsgrund(), v.filmplakat() == null ? null : v.filmplakat().adresse());
        }

        Vorstellung zuDomaene(List<Werbespot> werbung) {
            return new Vorstellung(new VorstellungId(vorstellungId), art, filmId == null ? null : new FilmId(filmId),
                    titel, altersfreigabe, werbung, eisverkauf, new SaalId(saalId),
                    platzanzahl == null ? null : new Saalgroesse(saalgroesseGueltigAb, platzanzahl), beginn, ende,
                    kartenpreis == null ? null : new Geldbetrag(kartenpreis, waehrung), zusatzvorstellung,
                    absetzungsgrund, filmplakatAdresse == null ? null : new Filmplakat(filmplakatAdresse));
        }
    }
}
