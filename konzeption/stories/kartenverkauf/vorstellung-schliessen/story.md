# Vorstellung schließen

**Als** Kino
**möchte ich** abgesetzte Vorstellungen aus dem Verkauf nehmen,
**damit** niemand mehr dafür kauft und alle ihr Geld zurückbekommen.

## Beschreibung
Ausgelöst durch `VorstellungAbgesetzt`. Unbar bezahlte Kinokarten werden sofort erstattet, bar bezahlte an der Kasse. Kinobesucher mit E-Mail-Adresse werden informiert.

## Regeln
- INV-4: Eine geschlossene Vorstellung ist nicht buchbar.
- INV-7: Bar erstattet wird nur an der Kasse.
- INV-10: Nach dem Absetzen gilt keine Rückgabefrist.

## Bezug
- Kontext: Kartenverkauf
- Operation: `VorstellungSchliessen`
- Akzeptanztests: `acceptance-tests/vorstellung-schliessen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
