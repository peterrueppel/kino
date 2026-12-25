package de.kino.saalverwaltung.adapter.in.web;

import de.kino.saalverwaltung.application.port.in.SaalEinrichtenCommand;
import de.kino.saalverwaltung.application.port.in.SaalUebersicht;
import de.kino.saalverwaltung.application.port.in.SaalUmbauenCommand;
import de.kino.saalverwaltung.application.port.in.SaeleAnzeigenQuery;
import de.kino.saalverwaltung.application.port.in.SaeleVerwalten;
import de.kino.saalverwaltung.domain.model.SaalId;
import de.kino.saalverwaltung.domain.model.Saalplan;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import de.kino.shared.adapter.web.Angelegt;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer(Rolle.KINOADMIN)
@RequestMapping("/api/saalverwaltung")
public class SaeleVerwaltenController {

    private final SaeleVerwalten saeleVerwalten;

    public SaeleVerwaltenController(SaeleVerwalten saeleVerwalten) {
        this.saeleVerwalten = saeleVerwalten;
    }

    @PostMapping("/saal")
    ResponseEntity<Angelegt> saalEinrichten(@Valid @RequestBody SaalEinrichtenRequest request) {
        SaalId id = saeleVerwalten.saalEinrichten(
                new SaalEinrichtenCommand(request.name(), request.saalplan(), request.gueltigAb()));
        return Angelegt.unter("/api/saalverwaltung/saal/", id);
    }

    @PostMapping("/saal/{id}/saal-umbauen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void saalUmbauen(@PathVariable UUID id, @Valid @RequestBody SaalUmbauenRequest request) {
        saeleVerwalten.saalUmbauen(new SaalUmbauenCommand(new SaalId(id), request.saalplan(), request.gueltigAb()));
    }

    @GetMapping("/saele-anzeigen")
    List<SaalUebersicht> saeleAnzeigen() {
        return saeleVerwalten.saeleAnzeigen(new SaeleAnzeigenQuery());
    }

    record SaalEinrichtenRequest(@NotNull String name, @NotNull Saalplan saalplan, @NotNull LocalDate gueltigAb) {
    }

    record SaalUmbauenRequest(@NotNull Saalplan saalplan, @NotNull LocalDate gueltigAb) {
    }
}
