package de.kino.programm.adapter.out.persistence;

import de.kino.programm.domain.model.Altersfreigabe;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "film")
class FilmJpaEntity {

    @Id
    private UUID id;

    @Column(nullable = false, length = 1_000_000)
    private String titel;

    @Column(nullable = false)
    private Duration laufzeit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Altersfreigabe altersfreigabe;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "film_verleihvorgabe", joinColumns = @JoinColumn(name = "film_id"))
    @OrderColumn(name = "position")
    @Column(name = "vorgabe", nullable = false, length = 1_000_000)
    private List<String> verleihvorgaben = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "film_werbespot", joinColumns = @JoinColumn(name = "film_id"))
    @OrderColumn(name = "position")
    private List<WerbespotEmbeddable> werbung = new ArrayList<>();

    /** Fehlt, wenn dem Film kein Filmplakat zugeordnet ist. */
    @Column(name = "filmplakat_adresse", length = 2000)
    private String filmplakatAdresse;

    protected FilmJpaEntity() {
    }

    FilmJpaEntity(UUID id, String titel, Duration laufzeit, Altersfreigabe altersfreigabe,
            List<String> verleihvorgaben, List<WerbespotEmbeddable> werbung, String filmplakatAdresse) {
        this.id = id;
        this.titel = titel;
        this.laufzeit = laufzeit;
        this.altersfreigabe = altersfreigabe;
        this.verleihvorgaben = new ArrayList<>(verleihvorgaben);
        this.werbung = new ArrayList<>(werbung);
        this.filmplakatAdresse = filmplakatAdresse;
    }

    UUID id() {
        return id;
    }

    String titel() {
        return titel;
    }

    Duration laufzeit() {
        return laufzeit;
    }

    Altersfreigabe altersfreigabe() {
        return altersfreigabe;
    }

    List<String> verleihvorgaben() {
        return verleihvorgaben;
    }

    List<WerbespotEmbeddable> werbung() {
        return werbung;
    }

    String filmplakatAdresse() {
        return filmplakatAdresse;
    }
}
