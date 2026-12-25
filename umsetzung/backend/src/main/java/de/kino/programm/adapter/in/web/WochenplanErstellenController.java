package de.kino.programm.adapter.in.web;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmKorrigierenCommand;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.FilmplakatZuordnenCommand;
import de.kino.programm.application.port.in.PlanungsAnsicht;
import de.kino.programm.application.port.in.SaalAuswahl;
import de.kino.programm.application.port.in.SaeleZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.VerleihvorgabeErfassenCommand;
import de.kino.programm.application.port.in.VorstellungAbsetzenCommand;
import de.kino.programm.application.port.in.VorstellungEntfernenCommand;
import de.kino.programm.application.port.in.VorstellungPlanenCommand;
import de.kino.programm.application.port.in.WerbungZuordnenCommand;
import de.kino.programm.application.port.in.WochenplanAnlegenCommand;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.port.in.WochenplanFreigebenCommand;
import de.kino.programm.application.port.in.WochenplanungAnzeigenQuery;
import de.kino.programm.application.port.in.ZusatzvorstellungPlanenCommand;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Filmplakat;
import de.kino.programm.domain.model.Geldbetrag;
import de.kino.programm.domain.model.SaalId;
import de.kino.programm.domain.model.Veranstaltungsart;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import de.kino.shared.adapter.web.Angelegt;
import de.kino.shared.adapter.web.Ergebnis;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer(Rolle.KINOMANAGER)
@RequestMapping("/api/programm")
public class WochenplanErstellenController {

    private final WochenplanErstellen wochenplanErstellen;

    public WochenplanErstellenController(WochenplanErstellen wochenplanErstellen) {
        this.wochenplanErstellen = wochenplanErstellen;
    }

    @PostMapping("/film")
    ResponseEntity<FilmAnlegenResponse> filmAnlegen(@Valid @RequestBody FilmAnlegenRequest request) {
        FilmId id = wochenplanErstellen.filmAnlegen(
                new FilmAnlegenCommand(request.titel(), request.laufzeit(), request.altersfreigabe()));
        return ResponseEntity.created(URI.create("/api/programm/film/" + id.value()))
                .body(new FilmAnlegenResponse(id.value()));
    }

    @PostMapping("/film/{id}/film-korrigieren")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void filmKorrigieren(@PathVariable UUID id, @Valid @RequestBody FilmKorrigierenRequest request) {
        wochenplanErstellen.filmKorrigieren(new FilmKorrigierenCommand(
                new FilmId(id), request.titel(), request.laufzeit(), request.altersfreigabe()));
    }

    @PostMapping("/film/{id}/verleihvorgabe-erfassen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void verleihvorgabeErfassen(@PathVariable UUID id, @Valid @RequestBody VerleihvorgabeErfassenRequest request) {
        wochenplanErstellen.verleihvorgabeErfassen(new VerleihvorgabeErfassenCommand(new FilmId(id), request.vorgabe()));
    }

    @PostMapping("/film/{id}/werbung-zuordnen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void werbungZuordnen(@PathVariable UUID id, @Valid @RequestBody WerbungZuordnenRequest request) {
        wochenplanErstellen.werbungZuordnen(new WerbungZuordnenCommand(new FilmId(id), request.werbung()));
    }

    @PostMapping("/film/{id}/filmplakat-zuordnen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void filmplakatZuordnen(@PathVariable UUID id, @RequestBody FilmplakatZuordnenRequest request) {
        wochenplanErstellen.filmplakatZuordnen(new FilmplakatZuordnenCommand(new FilmId(id), request.filmplakat()));
    }

    @PostMapping("/wochenplan")
    ResponseEntity<Angelegt> wochenplanAnlegen(@Valid @RequestBody WochenplanAnlegenRequest request) {
        return Angelegt.unter("/api/programm/wochenplan/",
                wochenplanErstellen.wochenplanAnlegen(new WochenplanAnlegenCommand(request.ersterTag())));
    }

    @PostMapping("/wochenplan/{id}/vorstellung-planen")
    Ergebnis vorstellungPlanen(@PathVariable UUID id, @Valid @RequestBody VorstellungPlanenRequest r) {
        return new Ergebnis(wochenplanErstellen.vorstellungPlanen(new VorstellungPlanenCommand(new WochenplanId(id), r.art(),
                new SaalId(r.saalId()), r.beginn(), r.filmId() == null ? null : new FilmId(r.filmId()), r.titel(),
                r.dauer(), r.kartenpreis())));
    }

    @PostMapping("/wochenplan/{id}/vorstellung-entfernen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void vorstellungEntfernen(@PathVariable UUID id, @Valid @RequestBody VorstellungEntfernenRequest request) {
        wochenplanErstellen.vorstellungEntfernen(new VorstellungEntfernenCommand(
                new WochenplanId(id), new VorstellungId(request.vorstellungId())));
    }

    @PostMapping("/wochenplan/{id}/wochenplan-freigeben")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void wochenplanFreigeben(@PathVariable UUID id) {
        wochenplanErstellen.wochenplanFreigeben(new WochenplanFreigebenCommand(new WochenplanId(id)));
    }

    @PostMapping("/wochenplan/{id}/vorstellung-absetzen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void vorstellungAbsetzen(@PathVariable UUID id, @Valid @RequestBody VorstellungAbsetzenRequest request) {
        wochenplanErstellen.vorstellungAbsetzen(new VorstellungAbsetzenCommand(
                new WochenplanId(id), new VorstellungId(request.vorstellungId())));
    }

    @PostMapping("/wochenplan/{id}/zusatzvorstellung-planen")
    Ergebnis zusatzvorstellungPlanen(@PathVariable UUID id, @Valid @RequestBody ZusatzvorstellungPlanenRequest r) {
        return new Ergebnis(wochenplanErstellen.zusatzvorstellungPlanen(new ZusatzvorstellungPlanenCommand(new WochenplanId(id), r.art(),
                new SaalId(r.saalId()), r.beginn(), r.filmId() == null ? null : new FilmId(r.filmId()), r.titel(),
                r.dauer(), r.kartenpreis())));
    }

    @GetMapping("/wochenplanung-anzeigen")
    PlanungsAnsicht wochenplanungAnzeigen(@RequestParam LocalDate tag) {
        return wochenplanErstellen.wochenplanungAnzeigen(new WochenplanungAnzeigenQuery(tag));
    }

    @GetMapping("/saele-zur-planung-anzeigen")
    List<SaalAuswahl> saeleZurPlanungAnzeigen(@RequestParam LocalDate tag) {
        return wochenplanErstellen.saeleZurPlanungAnzeigen(new SaeleZurPlanungAnzeigenQuery(tag));
    }

    @GetMapping("/filme-zur-planung-anzeigen")
    List<FilmAuswahl> filmeZurPlanungAnzeigen() {
        return wochenplanErstellen.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()).stream()
                .map(FilmAuswahl::von)
                .toList();
    }

    // Nur die Pflichtfelder des Vertrags werden hier geprüft, die Regeln prüft die Domäne.

    record FilmKorrigierenRequest(@NotNull String titel, @NotNull Duration laufzeit,
            @NotNull Altersfreigabe altersfreigabe) {
    }

    record VerleihvorgabeErfassenRequest(@NotNull String vorgabe) {
    }

    record WerbungZuordnenRequest(@NotNull List<de.kino.programm.domain.model.@NotNull Werbespot> werbung) {
    }

    /** Ohne Filmplakat wird das bisherige entfernt. */
    record FilmplakatZuordnenRequest(Filmplakat filmplakat) {
    }

    record WochenplanAnlegenRequest(@NotNull LocalDate ersterTag) {
    }

    record VorstellungPlanenRequest(@NotNull Veranstaltungsart art, @NotNull UUID saalId, @NotNull Instant beginn,
            UUID filmId, String titel, Duration dauer, Geldbetrag kartenpreis) {
    }

    record ZusatzvorstellungPlanenRequest(@NotNull Veranstaltungsart art, @NotNull UUID saalId, @NotNull Instant beginn,
            UUID filmId, String titel, Duration dauer, Geldbetrag kartenpreis) {
    }

    record VorstellungEntfernenRequest(@NotNull UUID vorstellungId) {
    }

    record VorstellungAbsetzenRequest(@NotNull UUID vorstellungId) {
    }
}
