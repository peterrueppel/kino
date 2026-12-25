package de.kino.kartenverkauf.adapter.in.web;

import de.kino.kartenverkauf.application.port.in.Belegungsplan;
import de.kino.kartenverkauf.application.port.in.BelegungsplanAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.KaufAbbrechenCommand;
import de.kino.kartenverkauf.application.port.in.KaufAbschliessenCommand;
import de.kino.kartenverkauf.application.port.in.KinokarteAnsicht;
import de.kino.kartenverkauf.application.port.in.KinokartenAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.KinokartenKaufen;
import de.kino.kartenverkauf.application.port.in.KinokartenZurueckgebenCommand;
import de.kino.kartenverkauf.application.port.in.PlaetzeVorschlagenQuery;
import de.kino.kartenverkauf.application.port.in.SitzplaetzeReservierenCommand;
import de.kino.kartenverkauf.application.port.in.VorstellungZumVerkauf;
import de.kino.kartenverkauf.application.port.in.VorstellungenZumVerkaufAnzeigenQuery;
import de.kino.kartenverkauf.application.port.in.Vorstellungsauslastung;
import de.kino.kartenverkauf.application.port.in.VorstellungsauslastungAnzeigenQuery;
import de.kino.kartenverkauf.domain.model.Auftragsnummer;
import de.kino.kartenverkauf.domain.model.EMail;
import de.kino.kartenverkauf.domain.model.Kartennummer;
import de.kino.kartenverkauf.domain.model.ReservierungId;
import de.kino.kartenverkauf.domain.model.Sitzplatz;
import de.kino.kartenverkauf.domain.model.Vertriebsweg;
import de.kino.kartenverkauf.domain.model.VorstellungId;
import de.kino.kartenverkauf.domain.model.Zahlungsart;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Oeffentlich;
import de.kino.shared.adapter.anmeldung.Rolle;
import de.kino.shared.adapter.anmeldung.Zugangspruefung;
import de.kino.shared.adapter.web.Ergebnis;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Oeffentlich
@RequestMapping("/api/kartenverkauf")
public class KinokartenKaufenController {

    private final KinokartenKaufen kinokartenKaufen;

    public KinokartenKaufenController(KinokartenKaufen kinokartenKaufen) {
        this.kinokartenKaufen = kinokartenKaufen;
    }

    @GetMapping("/vorstellungen-zum-verkauf-anzeigen")
    @ErlaubtFuer(Rolle.KASSENMITARBEITER)
    List<VorstellungZumVerkauf> vorstellungenZumVerkaufAnzeigen(@RequestParam LocalDate tag) {
        return kinokartenKaufen.vorstellungenZumVerkaufAnzeigen(new VorstellungenZumVerkaufAnzeigenQuery(tag));
    }

    @GetMapping("/vorstellungsauslastung-anzeigen")
    List<Vorstellungsauslastung> vorstellungsauslastungAnzeigen(@RequestParam LocalDate ersterTag) {
        return kinokartenKaufen.vorstellungsauslastungAnzeigen(new VorstellungsauslastungAnzeigenQuery(ersterTag));
    }

    @GetMapping("/vorstellung/{id}/belegungsplan-anzeigen")
    Belegungsplan belegungsplanAnzeigen(@PathVariable UUID id) {
        return kinokartenKaufen.belegungsplanAnzeigen(new BelegungsplanAnzeigenQuery(new VorstellungId(id)));
    }

    @GetMapping("/vorstellung/{id}/plaetze-vorschlagen")
    List<Sitzplatz> plaetzeVorschlagen(@PathVariable UUID id, @RequestParam long anzahl) {
        return kinokartenKaufen.plaetzeVorschlagen(new PlaetzeVorschlagenQuery(new VorstellungId(id), anzahl));
    }

    @PostMapping("/vorstellung/{id}/sitzplaetze-reservieren")
    Ergebnis sitzplaetzeReservieren(@PathVariable UUID id, @Valid @RequestBody SitzplaetzeReservierenRequest request) {
        return new Ergebnis(kinokartenKaufen.sitzplaetzeReservieren(
                new SitzplaetzeReservierenCommand(new VorstellungId(id), request.sitzplaetze())));
    }

    @PostMapping("/vorstellung/{id}/kauf-abschliessen")
    Ergebnis kaufAbschliessen(@PathVariable UUID id, @Valid @RequestBody KaufAbschliessenRequest request) {
        pruefeZugang(request.vertriebsweg());
        return new Ergebnis(kinokartenKaufen.kaufAbschliessen(new KaufAbschliessenCommand(new VorstellungId(id),
                new ReservierungId(request.reservierungId()), request.vertriebsweg(), request.zahlungsart(),
                request.email())));
    }

    @PostMapping("/vorstellung/{id}/kauf-abbrechen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void kaufAbbrechen(@PathVariable UUID id, @Valid @RequestBody KaufAbbrechenRequest request) {
        kinokartenKaufen.kaufAbbrechen(
                new KaufAbbrechenCommand(new VorstellungId(id), new ReservierungId(request.reservierungId())));
    }

    @GetMapping("/kinokarten-anzeigen")
    List<KinokarteAnsicht> kinokartenAnzeigen(@RequestParam String auftragsnummer) {
        return kinokartenKaufen.kinokartenAnzeigen(new KinokartenAnzeigenQuery(new Auftragsnummer(auftragsnummer)));
    }

    @PostMapping("/vorstellung/{id}/kinokarten-zurueckgeben")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void kinokartenZurueckgeben(@PathVariable UUID id, @Valid @RequestBody KinokartenZurueckgebenRequest request) {
        pruefeZugang(request.vertriebsweg());
        kinokartenKaufen.kinokartenZurueckgeben(new KinokartenZurueckgebenCommand(new VorstellungId(id),
                new Auftragsnummer(request.auftragsnummer()),
                request.kartennummern().stream().map(Kartennummer::new).toList(), request.vertriebsweg()));
    }

    /** An der Kasse wird bar kassiert und erstattet, das darf nur das Personal. */
    private static void pruefeZugang(Vertriebsweg vertriebsweg) {
        if (vertriebsweg == Vertriebsweg.KASSE) {
            Zugangspruefung.verlange(Rolle.KASSENMITARBEITER);
        }
    }

    record SitzplaetzeReservierenRequest(@NotNull List<@NotNull Sitzplatz> sitzplaetze) {
    }

    record KaufAbschliessenRequest(@NotNull UUID reservierungId, @NotNull Vertriebsweg vertriebsweg,
            @NotNull Zahlungsart zahlungsart, EMail email) {
    }

    record KaufAbbrechenRequest(@NotNull UUID reservierungId) {
    }

    record KinokartenZurueckgebenRequest(@NotNull String auftragsnummer, @NotNull List<@NotNull String> kartennummern,
            @NotNull Vertriebsweg vertriebsweg) {
    }
}
