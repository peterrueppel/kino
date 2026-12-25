# Wochenabrechnung erstellen

**Als** Kinoadmin
**möchte ich** eine Kinowoche abrechnen,
**damit** die Buchhaltung die Einnahmen verbuchen kann.

## Beschreibung
Die Wochenabrechnung fasst alle Vorstellungen der Kinowoche zusammen und geht an die Buchhaltung. Abgesetzte Vorstellungen ohne verkaufte Kinokarten stehen mit 0 darin.

## Regeln
- INV-1: Eine Kinowoche wird erst nach ihrem Ende und nur einmal abgerechnet.
- INV-2: Der erste Tag ist ein Donnerstag.
- INV-3: Rückgaben nach der Wochenabrechnung ihrer Vorstellung zieht die nächste Wochenabrechnung genau einmal ab.

## Bezug
- Kontext: Abrechnung
- Operation: `WochenabrechnungErstellen`
- Akzeptanztests: `acceptance-tests/wochenabrechnung-erstellen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
