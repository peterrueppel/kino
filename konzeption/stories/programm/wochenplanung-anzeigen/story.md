# Wochenplanung anzeigen

**Als** Kinomanager
**möchte ich** den Wochenplan einer Kinowoche mit allen Vorstellungen sehen,
**damit** ich ihn weiter planen kann.

## Beschreibung
Der Kinomanager sieht den Wochenplan zu einem Tag in jedem Status, auch geschlossene und abgesetzte Vorstellungen, nach Beginn sortiert.

## Regeln
- Gibt es zu dem Tag keinen Wochenplan, ist er unbekannt.

## Bezug
- Kontext: Programm
- Operation: `WochenplanungAnzeigen`
- Akzeptanztests: `acceptance-tests/wochenplanung-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
