package de.kino.kartenverkauf.adapter.out.bezahlsystem;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Nur für Systemtests: stellt ein, ob die Simulation Zahlungen ablehnt. */
@RestController
@Profile("e2e")
class BezahlsystemTestzugang {

    private final BezahlsystemSimulation bezahlsystem;

    BezahlsystemTestzugang(BezahlsystemSimulation bezahlsystem) {
        this.bezahlsystem = bezahlsystem;
    }

    @PostMapping("/test/bezahlsystem")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void stelleEin(@RequestBody Einstellung einstellung) {
        bezahlsystem.lehneAb(einstellung.lehntAb());
    }

    record Einstellung(boolean lehntAb) {
    }
}
