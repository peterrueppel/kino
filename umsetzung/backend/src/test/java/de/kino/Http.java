package de.kino;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Kurzformen für Aufrufe laut API-Vertrag in den Integrationstests. */
record Http(MockMvc mvc) {

    ResultActions sende(String pfad, String json) throws Exception {
        return mvc.perform(post(pfad).with(Personal.mitAllenRollen()).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    ResultActions hole(String pfad) throws Exception {
        return mvc.perform(get(pfad).with(Personal.mitAllenRollen()));
    }

    /** Legt ein Aggregat an und liefert seine Kennung. */
    String lege(String pfad, String json) throws Exception {
        return JsonPath.read(sende(pfad, json).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.id");
    }

    String ergebnis(String pfad, String json) throws Exception {
        return JsonPath.read(sende(pfad, json).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(), "$.result");
    }
}
