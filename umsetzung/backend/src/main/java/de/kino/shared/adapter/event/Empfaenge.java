package de.kino.shared.adapter.event;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.function.Function;

/**
 * Legt fest, was ein Empfänger mit welchem Event tut. Jede Verarbeitung läuft in einer Transaktion mit dem Vermerk, dass
 * sie erledigt ist. Sie wirkt deshalb genau einmal und muss Wiederholungen nicht selbst erkennen.
 */
public final class Empfaenge {

    private final String empfaenger;
    private final Map<Class<?>, Verarbeitung<?, ?>> verarbeitungen = new LinkedHashMap<>();

    private Empfaenge(String empfaenger) {
        this.empfaenger = empfaenger;
    }

    /** @param empfaenger Kontextname. Er steht in der Datenbank und darf sich nicht ändern, solange Events warten. */
    public static Empfaenge fuer(String empfaenger) {
        return new Empfaenge(empfaenger);
    }

    public <E> Empfaenge von(Class<E> event, Consumer<E> verarbeitung) {
        return jeTeil(event, List::of, verarbeitung);
    }

    /**
     * Verarbeitet jeden Teil für sich: Scheitert einer endgültig, kommen die übrigen trotzdem an.
     *
     * @param teile liefert zum selben Event immer dieselben Teile in derselben Reihenfolge
     */
    public <E, T> Empfaenge jeTeil(Class<E> event, Function<E, List<T>> teile, Consumer<T> verarbeitung) {
        if (verarbeitungen.put(event, new Verarbeitung<>(event, teile, verarbeitung)) != null) {
            throw new IllegalArgumentException(empfaenger + " empfängt " + event.getSimpleName() + " doppelt");
        }
        return this;
    }

    String empfaenger() {
        return empfaenger;
    }

    /** Null, wenn der Empfänger das Event nicht braucht. */
    Verarbeitung<?, ?> zu(Class<?> event) {
        return verarbeitungen.get(event);
    }

    Verarbeitung<?, ?> zu(String typ) {
        return verarbeitungen.values().stream().filter(v -> v.event.getName().equals(typ)).findFirst()
                .orElseThrow(() -> new IllegalStateException(empfaenger + " kennt das Event " + typ + " nicht"));
    }

    record Verarbeitung<E, T>(Class<E> event, Function<E, List<T>> teile, Consumer<T> verarbeitung) {

        int anzahlTeile(Object inhalt) {
            return teile.apply(event.cast(inhalt)).size();
        }

        void verarbeite(Object inhalt, int teil) {
            verarbeitung.accept(teile.apply(event.cast(inhalt)).get(teil));
        }
    }
}
