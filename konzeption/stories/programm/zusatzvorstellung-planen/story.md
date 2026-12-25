# Zusatzvorstellung planen

**Als** Kinomanager
**möchte ich** einen Ersatz für eine wegen Saalumbaus abgesetzte Vorstellung planen,
**damit** die Kinowoche trotz Umbau ein vollständiges Programm hat.

## Beschreibung
Der Kinomanager ergänzt einen freigegebenen Wochenplan um eine Zusatzvorstellung. Sie ist sofort verbindlich und öffentlich.

## Regeln
- INV-3: Zusatzvorstellungen gibt es nur in einem freigegebenen Wochenplan.
- INV-10: Sie hält ihre Saalgröße fest.
- INV-12: Sie beginnt in der Zukunft.
- INV-13: Höchstens eine je wegen Saalumbaus abgesetzter Vorstellung.
- Alle Regeln aus `VorstellungPlanen` (INV-1, 2, 6, 7, 8, 11) gelten ebenso.

## Bezug
- Kontext: Programm
- Operation: `ZusatzvorstellungPlanen`
- Akzeptanztests: `acceptance-tests/zusatzvorstellung-planen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
