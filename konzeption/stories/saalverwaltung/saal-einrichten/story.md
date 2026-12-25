# Saal einrichten

**Als** Kinoadmin
**möchte ich** einen Saal mit seinen Reihen einrichten,
**damit** er für Planung und Kartenverkauf bereitsteht.

## Beschreibung
Der Kinoadmin erfasst Name, Reihen und den ersten Tag des Saals.

## Regeln
- INV-1: An jedem Tag ab der Einrichtung gilt genau eine Bestuhlung.
- INV-2: Der Name eines Saals ist eindeutig, Groß- und Kleinschreibung zählen nicht.

## Bezug
- Kontext: Saalverwaltung
- Operation: `SaalEinrichten`
- Akzeptanztests: `acceptance-tests/saal-einrichten.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
