# Wochenabrechnung erstellen

**Als** Kinoadmin
**möchte ich** eine Kinowoche abrechnen,
**damit** die Buchhaltung die Einnahmen verbuchen kann.

## Beschreibung
Die Wochenabrechnung fasst alle Vorstellungen der Kinowoche zusammen und geht an die Buchhaltung.

## Regeln
- INV-1: Eine Kinowoche wird erst nach ihrem Ende und nur einmal abgerechnet.
- INV-2: Der erste Tag ist ein Donnerstag.

## Bezug
- Kontext: Abrechnung
- Operation: `WochenabrechnungErstellen`
- Akzeptanztests: `acceptance-tests/wochenabrechnung-erstellen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
