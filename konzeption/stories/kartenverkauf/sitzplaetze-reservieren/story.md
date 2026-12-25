# Sitzplätze reservieren

**Als** Kinobesucher
**möchte ich** gewählte Plätze während des Kaufs für mich halten,
**damit** sie mir niemand wegnimmt, während ich bezahle.

## Beschreibung
Die Reservierung beginnt den Kauf. Sie hält die Plätze 10 Minuten. Der Kinobesucher sieht, bis wann.

## Regeln
- INV-1: Ein Sitzplatz ist höchstens einmal vergeben.
- INV-2: Jeder Sitzplatz existiert im Saalplan.
- INV-3: Eine Reservierung umfasst 1 bis 10 verschiedene Sitzplätze.
- INV-4: Reserviert wird nur bis zum Beginn einer buchbaren Vorstellung.
- INV-5: Eine Reservierung gilt 10 Minuten.

## Bezug
- Kontext: Kartenverkauf
- Operation: `SitzplaetzeReservieren`
- Akzeptanztests: `acceptance-tests/sitzplaetze-reservieren.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
