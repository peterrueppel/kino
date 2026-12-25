package de.kino;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectDirectories;
import org.junit.platform.suite.api.Suite;

/**
 * Führt die Akzeptanztests der umgesetzten Stories aus.
 * Jeder Slice ergänzt sein Verzeichnis. Pfade sind relativ zum Backend-Verzeichnis.
 */
@Suite
@IncludeEngines("cucumber")
@SelectDirectories({
        "../../konzeption/stories/programm/film-anlegen",
        "../../konzeption/stories/programm/filme-zur-planung-anzeigen"
})
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "de.kino.acceptance")
class AcceptanceTest {
}
