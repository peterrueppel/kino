package de.kino.saalbetrieb.adapter.in.web;

import de.kino.saalbetrieb.application.port.in.EinlassKontrollieren;
import de.kino.saalbetrieb.application.port.in.KinokarteEntwertenCommand;
import de.kino.saalbetrieb.domain.model.Einlass;
import de.kino.saalbetrieb.domain.model.Kartennummer;
import de.kino.saalbetrieb.domain.model.VorstellungId;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer(Rolle.EINLASSER)
@RequestMapping("/api/saalbetrieb")
public class EinlassKontrollierenController {

    private final EinlassKontrollieren einlass;

    public EinlassKontrollierenController(EinlassKontrollieren einlass) {
        this.einlass = einlass;
    }

    @GetMapping("/einlass-anzeigen")
    List<Einlass> einlassAnzeigen() {
        return einlass.einlassAnzeigen();
    }

    @PostMapping("/kinokarte/{id}/kinokarte-entwerten")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void kinokarteEntwerten(@PathVariable String id, @Valid @RequestBody KinokarteEntwertenRequest request) {
        einlass.kinokarteEntwerten(
                new KinokarteEntwertenCommand(new Kartennummer(id), new VorstellungId(request.vorstellungId())));
    }

    record KinokarteEntwertenRequest(@NotNull UUID vorstellungId) {
    }
}
