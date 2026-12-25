# Auslastung anzeigen

**Als** Kinomanager
**möchte ich** Auslastung und Einnahmen je Vorstellung sehen,
**damit** ich kommende Wochen besser planen kann.

## Beschreibung
Der Kinomanager wählt einen Zeitraum. Die Vorstellungen sind nach Beginn sortiert, die Auslastung ist auf eine Nachkommastelle gerundet.

## Regeln
- Abgesetzte Vorstellungen ohne verkaufte Kinokarten erscheinen nicht.

## Bezug
- Kontext: Abrechnung
- Operation: `AuslastungAnzeigen`
- Akzeptanztests: `acceptance-tests/auslastung-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
