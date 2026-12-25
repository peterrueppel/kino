# Plätze vorschlagen

**Als** Kinobesucher
**möchte ich** zusammenhängende Plätze vorgeschlagen bekommen,
**damit** unsere Gruppe schnell nebeneinander sitzt.

## Beschreibung
Das System sucht von hinten nach vorne die ersten zusammenhängenden freien Plätze einer Reihe. Gibt es keine, ist der Vorschlag leer.

## Regeln
- Vorgeschlagen werden 1 bis 10 Plätze.

## Bezug
- Kontext: Kartenverkauf
- Operation: `PlaetzeVorschlagen`
- Akzeptanztests: `acceptance-tests/plaetze-vorschlagen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
