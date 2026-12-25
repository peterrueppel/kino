package de.kino.shared.adapter.persistence;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Sperrt die Zeile eines Aggregats, bevor es zum Ändern geladen wird. Gleichzeitige Änderungen laufen so nacheinander,
 * und jede sieht das Ergebnis der vorigen. Reine Abfragen sperren nicht.
 */
@Component
public class Zeilensperre {

    private final EntityManager entityManager;

    public Zeilensperre(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    /** @param tabelle fester Tabellenname aus dem Code, nie eine Eingabe */
    public void sperre(String tabelle, Object id) {
        if (TransactionSynchronizationManager.isActualTransactionActive()
                && !TransactionSynchronizationManager.isCurrentTransactionReadOnly()) {
            entityManager.createNativeQuery("select id from " + tabelle + " where id = :id for update")
                    .setParameter("id", id).getResultList();
        }
    }
}
