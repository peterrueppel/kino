package de.kino.programm.adapter.in.web;

import de.kino.programm.application.port.in.WochenplanAnsehen;
import de.kino.programm.application.port.in.WochenplanAnsicht;
import de.kino.programm.application.port.in.WochenplanAnzeigenQuery;
import java.time.LocalDate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/programm")
public class WochenplanAnsehenController {

    private final WochenplanAnsehen wochenplanAnsehen;

    public WochenplanAnsehenController(WochenplanAnsehen wochenplanAnsehen) {
        this.wochenplanAnsehen = wochenplanAnsehen;
    }

    @GetMapping("/wochenplan-anzeigen")
    WochenplanAnsicht wochenplanAnzeigen(@RequestParam LocalDate tag) {
        return wochenplanAnsehen.wochenplanAnzeigen(new WochenplanAnzeigenQuery(tag));
    }
}
