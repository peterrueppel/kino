# Saalgröße anpassen

**Als** System nach einer Meldung der Saalverwaltung
**möchte ich** die Saalgröße nach einem Umbau anpassen,
**damit** die Planung mit den richtigen Plätzen rechnet.

## Beschreibung
Aus `SaalUmgebaut` übernimmt *Programm* die Summe der Plätze ab dem Umbautag.

## Regeln
- INV-1: Eine Saalgröße mit gleichem ersten Tag ersetzt die vorhandene.

## Bezug
- Kontext: Programm
- Operation: `SaalgroesseAnpassen`
- Akzeptanztests: `acceptance-tests/saalgroesse-anpassen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
