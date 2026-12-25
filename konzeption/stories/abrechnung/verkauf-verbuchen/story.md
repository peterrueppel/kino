# Verkauf verbuchen

**Als** Kino
**möchte ich** verkaufte Kinokarten je Vorstellung summieren,
**damit** die Auswertung stimmt.

## Beschreibung
Ausgelöst durch `KinokartenVerkauft`.

## Regeln
- INV-1: Jeder Kauf wird höchstens einmal verbucht.

## Bezug
- Kontext: Abrechnung
- Operation: `VerkaufVerbuchen`
- Akzeptanztests: `acceptance-tests/verkauf-verbuchen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
