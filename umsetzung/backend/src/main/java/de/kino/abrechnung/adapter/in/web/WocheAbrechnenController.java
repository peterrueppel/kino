package de.kino.abrechnung.adapter.in.web;

import de.kino.abrechnung.application.port.in.WocheAbrechnen;
import de.kino.abrechnung.application.port.in.WochenabrechnungErstellenCommand;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import de.kino.shared.adapter.web.Angelegt;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer(Rolle.KINOADMIN)
@RequestMapping("/api/abrechnung")
public class WocheAbrechnenController {

    private final WocheAbrechnen wocheAbrechnen;

    public WocheAbrechnenController(WocheAbrechnen wocheAbrechnen) {
        this.wocheAbrechnen = wocheAbrechnen;
    }

    @PostMapping("/wochenabrechnung")
    ResponseEntity<Angelegt> wochenabrechnungErstellen(@Valid @RequestBody WochenabrechnungErstellenRequest request) {
        return Angelegt.unter("/api/abrechnung/wochenabrechnung/",
                wocheAbrechnen.wochenabrechnungErstellen(new WochenabrechnungErstellenCommand(request.ersterTag())));
    }

    record WochenabrechnungErstellenRequest(@NotNull LocalDate ersterTag) {
    }
}
