package de.kino.shared.adapter.event;

import java.util.Collection;
import java.util.function.Consumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Übernimmt die Teile eines Events unabhängig voneinander: Scheitert einer, kommen die folgenden trotzdem an.
 * Der gescheiterte steht nur im Log, wiederholt wird er nicht.
 */
public final class Einzeln {

    private static final Logger LOG = LoggerFactory.getLogger(Einzeln.class);

    private Einzeln() {
    }

    public static <T> void uebernimm(Collection<T> teile, Consumer<T> uebernahme) {
        int nummer = 0;
        for (T teil : teile) {
            nummer++;
            try {
                uebernahme.accept(teil);
            } catch (RuntimeException e) {
                // Ohne den Inhalt: Kartennummern berechtigen zum Zutritt und gehören nicht ins Log.
                LOG.error("{} {} von {} konnte nicht übernommen werden",
                        teil.getClass().getSimpleName(), nummer, teile.size(), e);
            }
        }
    }
}
