package de.kino.shared.adapter.event;

import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.AbstractPlatformTransactionManager;
import org.springframework.transaction.support.DefaultTransactionStatus;

/**
 * Transaktion ohne Datenbankverbindung. Sie löst nur die {@code @TransactionalEventListener} aus: jeden für sich, der
 * Fehler des einen hält die anderen nicht auf.
 */
class OhneRessource extends AbstractPlatformTransactionManager {

    @Override
    protected Object doGetTransaction() {
        return new Object();
    }

    @Override
    protected void doBegin(Object transaction, TransactionDefinition definition) {
        // nichts zu öffnen
    }

    @Override
    protected void doCommit(DefaultTransactionStatus status) {
        // nichts zu schreiben
    }

    @Override
    protected void doRollback(DefaultTransactionStatus status) {
        // nichts zurückzunehmen
    }
}
