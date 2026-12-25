package de.kino;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectDirectories;
import org.junit.platform.suite.api.Suite;

/**
 * Führt die Akzeptanztests aller Stories aus, jeder Kontext mit seinem Verzeichnis. Pfade sind relativ zum Backend-Verzeichnis.
 */
@Suite
@IncludeEngines("cucumber")
@SelectDirectories({
        "../../konzeption/stories/abrechnung",
        "../../konzeption/stories/kartenverkauf",
        "../../konzeption/stories/programm",
        "../../konzeption/stories/saalbetrieb",
        "../../konzeption/stories/saalverwaltung"
})
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "de.kino.acceptance")
class AcceptanceTest {
}
