package de.kino.programm.adapter.in.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.domain.model.Altersfreigabe;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.FilmtitelFehlt;
import de.kino.programm.domain.model.UngueltigeLaufzeit;
import java.time.Duration;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@WebMvcTest(WochenplanErstellenController.class)
class WochenplanErstellenControllerTest {

    private static final String GUELTIG = """
            {"titel":"Pulp Fiction","laufzeit":"PT2H34M","altersfreigabe":"FSK16"}""";

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private WochenplanErstellen wochenplanErstellen;

    @Test
    void filmAnlegenAntwortetMitKennungUndAdresse() throws Exception {
        UUID id = UUID.randomUUID();
        Mockito.when(wochenplanErstellen.filmAnlegen(Mockito.any())).thenReturn(new FilmId(id));

        sende(GUELTIG)
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/programm/film/" + id))
                .andExpect(jsonPath("$.id").value(id.toString()));

        ArgumentCaptor<FilmAnlegenCommand> command = ArgumentCaptor.forClass(FilmAnlegenCommand.class);
        Mockito.verify(wochenplanErstellen).filmAnlegen(command.capture());
        assertThat(command.getValue()).isEqualTo(
                new FilmAnlegenCommand("Pulp Fiction", Duration.ofMinutes(154), Altersfreigabe.FSK16));
    }

    @Test
    @DisplayName("INV-1: UngueltigeLaufzeit wird zu 409")
    void ungueltigeLaufzeit() throws Exception {
        Mockito.when(wochenplanErstellen.filmAnlegen(Mockito.any())).thenThrow(new UngueltigeLaufzeit());

        sende(GUELTIG)
                .andExpect(status().isConflict())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:problem:programm:ungueltige-laufzeit"))
                .andExpect(jsonPath("$.title").value("UngueltigeLaufzeit"))
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    @DisplayName("INV-2: FilmtitelFehlt wird zu 409")
    void filmtitelFehlt() throws Exception {
        Mockito.when(wochenplanErstellen.filmAnlegen(Mockito.any())).thenThrow(new FilmtitelFehlt());

        sende(GUELTIG)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.type").value("urn:problem:programm:filmtitel-fehlt"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"laufzeit\":\"PT2H\",\"altersfreigabe\":\"FSK16\"}",
            "{\"titel\":\"Pulp Fiction\",\"altersfreigabe\":\"FSK16\"}",
            "{\"titel\":\"Pulp Fiction\",\"laufzeit\":\"PT2H\"}",
            "{\"titel\":\"Pulp Fiction\",\"laufzeit\":\"zwei Stunden\",\"altersfreigabe\":\"FSK16\"}",
            "{\"titel\":\"Pulp Fiction\",\"laufzeit\":\"PT2H\",\"altersfreigabe\":\"FSK21\"}",
            "{\"titel\":\"Pulp Fiction\",\"laufzeit\":\"PT2H\",\"altersfreigabe\":1}",
            "kein JSON"
    })
    void ungueltigeEingabeWirdZu400(String anfrage) throws Exception {
        sende(anfrage)
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:problem:validation"));

        Mockito.verifyNoInteractions(wochenplanErstellen);
    }

    private ResultActions sende(String anfrage) throws Exception {
        return mvc.perform(post("/api/programm/film").contentType(MediaType.APPLICATION_JSON).content(anfrage));
    }
}
