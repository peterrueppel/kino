# Saal umbauen

**Als** Kinoadmin
**möchte ich** eine neue Bestuhlung ab einem Tag festlegen,
**damit** Planung und Kartenverkauf ab dann die richtigen Plätze kennen.

## Beschreibung
Der Kinoadmin erfasst einen Umbau im Voraus. Der Rückbau ist ein weiterer Umbau. Reihen behalten ihre Bezeichnung, die Zählung kann bei Reihe 6 beginnen.

## Regeln
- INV-1: Kein erster Tag kommt doppelt vor.

## Bezug
- Kontext: Saalverwaltung
- Operation: `SaalUmbauen`
- Akzeptanztests: `acceptance-tests/saal-umbauen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
