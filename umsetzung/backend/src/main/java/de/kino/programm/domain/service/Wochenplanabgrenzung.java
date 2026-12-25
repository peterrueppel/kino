package de.kino.programm.domain.service;

import de.kino.programm.domain.model.Belegung;
import de.kino.programm.domain.model.Vorstellung;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanExistiertBereits;
import java.util.List;
import java.util.Optional;

/** Regeln zwischen Wochenplänen. */
public class Wochenplanabgrenzung {

    /** Je erstem Tag gibt es höchstens einen Wochenplan. */
    public void pruefeEindeutigkeit(Optional<Wochenplan> vorhandener) {
        if (vorhandener.isPresent()) {
            throw new WochenplanExistiertBereits();
        }
    }

    /** Nicht abgesetzte Vorstellungen der Nachbarwochen, gleich in welchem Status deren Plan ist. */
    public List<Belegung> belegungenDerNachbarn(List<Wochenplan> nachbarn) {
        return nachbarn.stream()
                .flatMap(plan -> plan.vorstellungen().stream())
                .filter(vorstellung -> !vorstellung.istAbgesetzt())
                .map(Vorstellung::belegung)
                .toList();
    }
}
