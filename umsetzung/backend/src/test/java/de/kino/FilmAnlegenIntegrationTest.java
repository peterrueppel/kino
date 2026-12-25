package de.kino;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.domain.model.FilmId;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class FilmAnlegenIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private FilmRepository filme;

    @Test
    void angelegterFilmIstGespeichert() throws Exception {
        String adresse = mvc.perform(post("/api/programm/film").with(Personal.mitAllenRollen()).contentType(MediaType.APPLICATION_JSON).content("""
                        {"titel":"Pulp Fiction","laufzeit":"PT154M","altersfreigabe":"FSK16"}"""))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getHeader("Location");

        FilmId id = new FilmId(UUID.fromString(adresse.substring(adresse.lastIndexOf('/') + 1)));
        assertThat(filme.finde(id)).hasValueSatisfying(
                film -> assertThat(film.titel()).isEqualTo("Pulp Fiction"));
    }
}
