# ADR 0001: Outbox für Events zwischen den Kontexten

- **Status:** angenommen, 2026-12-25 (`protokolle/2026-12-25.md`, E88)
- **Betrifft:** `umsetzung/backend`, Paket `de.kino.shared.adapter.event`

## Ausgangslage
Bisher wurden Events nach dem Commit nur im Speicher zugestellt. Bei einem Absturz oder einem Fehler beim Empfänger gingen sie verloren. Ein Verkauf konnte so in der Abrechnung fehlen oder eine Kinokarte am Einlass unbekannt sein.

## Entscheidung
1. Ein Event wird in der Transaktion gespeichert, in der es entsteht (`outbox_ereignis`), mit einer Zustellung je Empfänger (`outbox_zustellung`).
2. Der Empfänger verarbeitet es in einer Transaktion mit dem Vermerk, dass es erledigt ist. Es wirkt deshalb **genau einmal**.
3. Die Nummer wird erst unmittelbar vor dem Commit unter einer Sperre vergeben (`outbox_reihe`). Die Reihenfolge der Events ist damit die der Commits, auch bei mehreren Prozessen.
4. Der auslösende Aufruf stellt selbst zu, bevor er zurückkehrt. Im Normalfall sind alle Kontexte danach auf demselben Stand, wie bisher.
5. Scheitert ein Empfänger, wird im Hintergrund wiederholt, mit wachsender Pause (1, 2, 4 … Sekunden, 8 Versuche, gut 2 Minuten). So lange warten die späteren Events **dieses** Empfängers.
6. Nach dem letzten Versuch bleibt das Event mit dem Stand `GESCHEITERT` liegen, steht als Fehler im Log, und es geht mit dem nächsten weiter.
7. Ein Event mit vielen Teilen, etwa ein Wochenplan, wird je Teil zugestellt. Eine fehlerhafte Vorstellung hält die übrigen nicht dauerhaft auf.
8. Erledigte Events werden sofort gelöscht, denn sie enthalten Kartennummern und Auftragsnummern.

## Abweichung vom Binding `java-spring`
Das Binding sieht `@TransactionalEventListener` mit `REQUIRES_NEW` vor. Hier melden sich Empfänger über `Ereignisempfaenger` an, und ihre Anwendungsfälle nehmen an der Transaktion der Zustellung teil. Sonst ließe sich Punkt 2 nicht erreichen.

## Alternativen
- **Spring Modulith (Event Publication Registry):** weniger eigener Code, sichert aber weder die Reihenfolge zu noch die gemeinsame Transaktion. Jeder Empfänger müsste Wiederholungen selbst erkennen.
- **Nachrichtensystem, z. B. Kafka:** für einen modularen Monolithen mit einer Datenbank unnötiger Betrieb.
- **Endlos wiederholen statt liegen lassen:** Ein einziges fehlerhaftes Event hielte einen Kontext auf Dauer an.

## Folgen
- Schreibende Aufrufe, die Events auslösen, werden beim Commit kurz nacheinander abgearbeitet. Für ein Kino ist das unerheblich.
- Bezahlsystem und E-Mail-Versand liegen außerhalb der Datenbank. Eine Erstattung kann bei einer Wiederholung doppelt ausgelöst werden. Mit einem echten Bezahlsystem braucht sie eine eindeutige Vorgangsnummer (Annahmen T5, F5).
- Gescheiterte Events muss der Betrieb im Log oder in `outbox_zustellung` erkennen, eine Oberfläche dafür gibt es nicht. Vor dem erneuten Zustellen (`stand = 'OFFEN'`, `versuche = 0`) ist zu prüfen, ob spätere Events desselben Empfängers schon verarbeitet sind.
- Vor einem Neustart schützt die Outbox erst mit einer dauerhaften Datenbank. Lokal liegt H2 im Speicher.
