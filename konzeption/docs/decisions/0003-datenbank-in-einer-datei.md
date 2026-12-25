# ADR 0003: Datenbank in einer Datei

- **Status:** angenommen, 2026-12-25 (`protokolle/2026-12-25.md`, E166)
- **Betrifft:** `umsetzung/backend`, `application.yaml`

## Ausgangslage
H2 lag im Speicher. Jeder Neustart löschte Wochenpläne, Verkäufe und Abrechnungen, auch noch nicht zugestellte Events der Outbox. Gewünscht ist eine dauerhafte, aber minimale Datenbank.

## Entscheidung
1. H2 bleibt und speichert in einer Datei, voreingestellt `daten/kino.mv.db` im Startverzeichnis des Backends (`kino.datenbank.ort`).
2. Jeder Commit wird sofort geschrieben (`WRITE_DELAY=0`), nicht erst nach einer halben Sekunde. Ein abgestürztes Backend verliert so keinen bestätigten Verkauf.
3. Hibernate ergänzt beim Start fehlende Tabellen und Spalten (`ddl-auto: update`) und löscht nichts.
4. Alle Tests und das Profil `e2e` bleiben im Speicher. Die Systemtests leeren ihre Datenbank vor jedem Szenario und dürfen nie eine Datei treffen.

## Alternativen
- **PostgreSQL:** die übliche Wahl für den Betrieb, braucht aber einen eigenen Server mit Einrichtung, Benutzern und Sicherung.
- **SQLite:** ebenfalls eine Datei, aber eine neue Abhängigkeit. Zeilen lassen sich nicht sperren, darauf beruhen Verkauf und Outbox.
- **Flyway für Änderungen am Schema:** bewusst noch nicht, siehe Folgen.

## Folgen
- Nur **ein** Backend kann die Datei öffnen. Ein zweites bricht beim Start mit einer Meldung ab.
- Durch das sofortige Schreiben ist die Datei im Betrieb größer als ihr Inhalt. Gemessen mit den Testdaten: höchstens 72 MB, unter Dauerlast pendelt sie sich ein, beim Beenden schrumpft sie meist auf wenige MB.
- `update` benennt nichts um, ändert keine bestehenden Spalten und keine Aufzählungen und füllt keine neuen Pflichtfelder. Nach solchen Änderungen am Modell ist lokal die Datei zu löschen. Bevor echte Daten entstehen, braucht es geordnete Migrationen, z. B. mit Flyway.
- Die Datei enthält E-Mail-Adressen und Kartennummern unverschlüsselt. Zugriff darf nur das Backend haben, die Sicherung muss der Betrieb einrichten.
- Gegen einen Stromausfall schützt `WRITE_DELAY=0` nicht sicher, weil H2 nicht auf das Schreiben der Platte wartet.
- Anmeldungen bleiben im Speicher: Nach einem Neustart meldet sich das Personal neu an.
