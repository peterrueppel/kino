package de.kino.kartenverkauf.adapter.out.persistence;

import de.kino.kartenverkauf.domain.model.Altersfreigabe;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.Buchbarkeit;
import de.kino.kartenverkauf.domain.model.EMail;
import de.kino.kartenverkauf.domain.model.Geldbetrag;
import de.kino.kartenverkauf.domain.model.Kartennummer;
import de.kino.kartenverkauf.domain.model.Kartenstatus;
import de.kino.kartenverkauf.domain.model.Kauf;
import de.kino.kartenverkauf.domain.model.Kinokarte;
import de.kino.kartenverkauf.domain.model.Reihe;
import de.kino.kartenverkauf.domain.model.Reservierung;
import de.kino.kartenverkauf.domain.model.ReservierungId;
import de.kino.kartenverkauf.domain.model.Saalplan;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.Vertriebsweg;
import de.kino.kartenverkauf.domain.model.Vorstellung;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.kartenverkauf.domain.model.Zahlungsart;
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
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity(name = "KartenverkaufVorstellung")
@Table(name = VorstellungJpaEntity.TABELLE)
class VorstellungJpaEntity {

    static final String TABELLE = "kartenverkauf_vorstellung";

    @Id
    private UUID id;

    @Column(nullable = false, length = 1_000_000)
    private String titel;

    @Column(nullable = false)
    private Instant beginn;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal kartenpreis;

    @Column(nullable = false)
    private String waehrung;

    @Column(nullable = false, length = 1_000_000)
    private String saalName;

    @Enumerated(EnumType.STRING)
    private Altersfreigabe altersfreigabe;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Buchbarkeit buchbarkeit;

    @ElementCollection
    @CollectionTable(name = "kartenverkauf_reihe", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @OrderColumn(name = "position")
    private List<ReiheEmbeddable> reihen = new ArrayList<>();

    /** Alle Plätze aller Reservierungen. */
    @ElementCollection
    @CollectionTable(name = "kartenverkauf_reservierter_platz", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @OrderColumn(name = "position")
    private List<ReservierterPlatzEmbeddable> reservierungen = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "kartenverkauf_kauf", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @OrderColumn(name = "position")
    private List<KaufEmbeddable> kaeufe = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "kartenverkauf_kinokarte", joinColumns = @JoinColumn(name = "vorstellung_id"))
    @OrderColumn(name = "position")
    private List<KinokarteEmbeddable> kinokarten = new ArrayList<>();

    protected VorstellungJpaEntity() {
    }

    static VorstellungJpaEntity von(Vorstellung v) {
        VorstellungJpaEntity entity = new VorstellungJpaEntity();
        entity.id = v.id().value();
        entity.titel = v.titel();
        entity.beginn = v.beginn();
        entity.kartenpreis = v.kartenpreis().betrag();
        entity.waehrung = v.kartenpreis().waehrung();
        entity.saalName = v.saalName();
        entity.altersfreigabe = v.altersfreigabe();
        entity.buchbarkeit = v.buchbarkeit();
        v.saalplan().reihen().forEach(r -> entity.reihen.add(new ReiheEmbeddable(r.bezeichnung(), r.anzahlPlaetze())));
        v.reservierungen().forEach(r -> r.sitzplaetze().forEach(p -> entity.reservierungen.add(
                new ReservierterPlatzEmbeddable(r.id().value(), r.gueltigBis(), p.reihe(), p.nummer()))));
        v.kaeufe().forEach(k -> entity.kaeufe.add(new KaufEmbeddable(k.auftragsnummer().value(), k.vertriebsweg(),
                k.zahlungsart(), k.email() == null ? null : k.email().adresse(), k.gesamtpreis().betrag(),
                k.verkauftAm())));
        v.kinokarten().forEach(k -> entity.kinokarten.add(new KinokarteEmbeddable(k.kartennummer().value(),
                k.auftragsnummer().value(), k.sitzplatz().reihe(), k.sitzplatz().nummer(), k.preis().betrag(),
                k.status())));
        return entity;
    }

    Vorstellung zuDomaene() {
        Map<UUID, List<ReservierterPlatzEmbeddable>> jeReservierung = new LinkedHashMap<>();
        reservierungen.forEach(p -> jeReservierung.computeIfAbsent(p.reservierungId(), r -> new ArrayList<>()).add(p));
        return Vorstellung.rekonstituieren(new VorstellungId(id), titel, beginn,
                new Saalplan(reihen.stream().map(r -> new Reihe(r.bezeichnung(), r.anzahlPlaetze())).toList()),
                geld(kartenpreis), saalName, altersfreigabe, buchbarkeit,
                jeReservierung.entrySet().stream().map(e -> new Reservierung(new ReservierungId(e.getKey()),
                        e.getValue().stream().map(p -> new Sitzplatz(p.reihe(), p.nummer())).toList(),
                        e.getValue().getFirst().gueltigBis())).toList(),
                kaeufe.stream().map(k -> new Kauf(new Auftragsnummer(k.auftragsnummer()), k.vertriebsweg(),
                        k.zahlungsart(), k.email() == null ? null : new EMail(k.email()), geld(k.gesamtpreis()),
                        k.verkauftAm())).toList(),
                kinokarten.stream().map(k -> new Kinokarte(new Kartennummer(k.kartennummer()),
                        new Auftragsnummer(k.auftragsnummer()), new Sitzplatz(k.reihe(), k.nummer()), geld(k.preis()),
                        k.status())).toList());
    }

    private Geldbetrag geld(BigDecimal betrag) {
        return new Geldbetrag(betrag, waehrung);
    }

    @Embeddable
    record ReiheEmbeddable(String bezeichnung, long anzahlPlaetze) {
    }

    @Embeddable
    record ReservierterPlatzEmbeddable(UUID reservierungId, Instant gueltigBis, String reihe, long nummer) {
    }

    @Embeddable
    record KaufEmbeddable(String auftragsnummer, @Enumerated(EnumType.STRING) Vertriebsweg vertriebsweg,
            @Enumerated(EnumType.STRING) Zahlungsart zahlungsart, String email,
            @Column(precision = 19, scale = 2) BigDecimal gesamtpreis, Instant verkauftAm) {
    }

    @Embeddable
    record KinokarteEmbeddable(String kartennummer, String auftragsnummer, String reihe, long nummer,
            @Column(precision = 19, scale = 2) BigDecimal preis, @Enumerated(EnumType.STRING) Kartenstatus status) {
    }
}
