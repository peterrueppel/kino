package de.kino.shared.adapter.web;

import de.kino.shared.domain.Kennung;
import java.net.URI;
import org.springframework.http.ResponseEntity;

/** Antwort auf einen Command, der ein Aggregat anlegt. */
public record Angelegt(Kennung id) {

    public static ResponseEntity<Angelegt> unter(String pfad, Kennung id) {
        return ResponseEntity.created(URI.create(pfad + id.value())).body(new Angelegt(id));
    }
}
