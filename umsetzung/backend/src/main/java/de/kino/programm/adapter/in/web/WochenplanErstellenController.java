package de.kino.programm.adapter.in.web;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.domain.model.FilmId;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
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

    @GetMapping("/filme-zur-planung-anzeigen")
    List<FilmAuswahl> filmeZurPlanungAnzeigen() {
        return wochenplanErstellen.filmeZurPlanungAnzeigen(new FilmeZurPlanungAnzeigenQuery()).stream()
                .map(FilmAuswahl::von)
                .toList();
    }
}
