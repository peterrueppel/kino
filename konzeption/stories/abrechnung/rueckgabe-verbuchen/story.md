# Rückgabe verbuchen

**Als** Kino
**möchte ich** zurückgegebene Kinokarten abziehen,
**damit** die Einnahmen stimmen.

## Beschreibung
Ausgelöst durch `KinokartenZurueckgegeben`.

## Regeln
- INV-2: Jede Kinokarte wird höchstens einmal als zurückgegeben verbucht.

## Bezug
- Kontext: Abrechnung
- Operation: `RueckgabeVerbuchen`
- Akzeptanztests: `acceptance-tests/rueckgabe-verbuchen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
