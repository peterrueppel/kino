# Vorstellung absetzen

**Als** Kinomanager
**möchte ich** eine Vorstellung eines freigegebenen Wochenplans absetzen,
**damit** sie nicht stattfindet und Kinobesucher ihr Geld zurückbekommen.

## Beschreibung
Der Kinomanager setzt eine Vorstellung bis zu ihrem Beginn ab. Sie bleibt in der Planung sichtbar und verschwindet aus dem öffentlichen Wochenplan.

## Regeln
- INV-5: Abgesetzt wird nur eine noch nicht abgesetzte Vorstellung eines freigegebenen Wochenplans, und nur vor ihrem Beginn.

## Bezug
- Kontext: Programm
- Operation: `VorstellungAbsetzen`
- Akzeptanztests: `acceptance-tests/vorstellung-absetzen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
