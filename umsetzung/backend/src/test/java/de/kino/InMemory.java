package de.kino;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

/** Basis der In-Memory-Fakes für Repositories. */
public abstract class InMemory<I, A> {

    protected final Map<I, A> bestand = new LinkedHashMap<>();
    private final Function<A, I> kennung;

    protected InMemory(Function<A, I> kennung) {
        this.kennung = kennung;
    }

    public Optional<A> finde(I id) {
        return Optional.ofNullable(bestand.get(id));
    }

    public void speichere(A aggregat) {
        bestand.put(kennung.apply(aggregat), aggregat);
    }

    public List<A> alle() {
        return List.copyOf(bestand.values());
    }
}
