package de.kino.saalbetrieb.adapter.in.web;

import de.kino.saalbetrieb.application.port.in.AblaufplaeneAnsehen;
import de.kino.saalbetrieb.application.port.in.Gesamtablaufplan;
import de.kino.saalbetrieb.application.port.in.GesamtablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.application.port.in.Tagesablaufplan;
import de.kino.saalbetrieb.application.port.in.TagesablaufplanAnzeigenQuery;
import de.kino.saalbetrieb.domain.model.SaalId;
import de.kino.shared.adapter.anmeldung.ErlaubtFuer;
import de.kino.shared.adapter.anmeldung.Rolle;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ErlaubtFuer({Rolle.KINOMANAGER, Rolle.KINOADMIN, Rolle.KASSENMITARBEITER, Rolle.EINLASSER})
@RequestMapping("/api/saalbetrieb")
public class AblaufplaeneAnsehenController {

    private final AblaufplaeneAnsehen ablaufplaene;

    public AblaufplaeneAnsehenController(AblaufplaeneAnsehen ablaufplaene) {
        this.ablaufplaene = ablaufplaene;
    }

    @GetMapping("/tagesablaufplan-anzeigen")
    Tagesablaufplan tagesablaufplanAnzeigen(@RequestParam UUID saalId, @RequestParam LocalDate tag) {
        return ablaufplaene.tagesablaufplanAnzeigen(new TagesablaufplanAnzeigenQuery(new SaalId(saalId), tag));
    }

    @GetMapping("/gesamtablaufplan-anzeigen")
    Gesamtablaufplan gesamtablaufplanAnzeigen(@RequestParam LocalDate tag) {
        return ablaufplaene.gesamtablaufplanAnzeigen(new GesamtablaufplanAnzeigenQuery(tag));
    }
}
