# Belegungsplan anzeigen

**Als** Kinobesucher
**möchte ich** sehen, welche Plätze einer Vorstellung noch frei sind,
**damit** ich passende Plätze auswählen kann.

## Beschreibung
Der Belegungsplan zeigt alle Sitzplätze mit ihrem Zustand, dazu Titel, Beginn und Kartenpreis. Er sagt auch, ob noch Kinokarten verkauft werden.

## Regeln
- INV-5: Abgelaufene Reservierungen halten keine Plätze mehr.

## Bezug
- Kontext: Kartenverkauf
- Operation: `BelegungsplanAnzeigen`
- Akzeptanztests: `acceptance-tests/belegungsplan-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
