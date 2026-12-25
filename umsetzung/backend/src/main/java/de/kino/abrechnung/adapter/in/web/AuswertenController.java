package de.kino.abrechnung.adapter.in.web;

import de.kino.abrechnung.application.port.in.Auslastung;
import de.kino.abrechnung.application.port.in.AuslastungAnzeigenQuery;
import de.kino.abrechnung.application.port.in.Auswerten;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer(Rolle.KINOMANAGER)
@RequestMapping("/api/abrechnung")
public class AuswertenController {

    private final Auswerten auswerten;

    public AuswertenController(Auswerten auswerten) {
        this.auswerten = auswerten;
    }

    @GetMapping("/auslastung-anzeigen")
    List<Auslastung> auslastungAnzeigen(@RequestParam LocalDate von, @RequestParam LocalDate bis) {
        return auswerten.auslastungAnzeigen(new AuslastungAnzeigenQuery(von, bis));
    }
}
