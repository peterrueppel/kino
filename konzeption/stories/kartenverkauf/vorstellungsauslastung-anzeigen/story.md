# Vorstellungsauslastung anzeigen

**Als** Kinobesucher
**möchte ich** im Wochenplan sehen, wie voll die Vorstellungen sind,
**damit** ich eine wähle, in der es noch gute Plätze gibt.

## Beschreibung
Neben jeder Vorstellung des öffentlichen Wochenplans steht, wie viel Prozent der Plätze verkauft sind. Der Wochenplan selbst kommt aus *Programm*.

## Regeln
- Die Auslastung wird berechnet wie an der Kasse: Reservierungen zählen nicht, 100 % heißt ausgebucht.
- Öffentlich ist nur die Prozentzahl.
- INV-4: Begonnene und abgesetzte Vorstellungen sind nicht buchbar und fehlen.

## Bezug
- Kontext: Kartenverkauf
- Operation: `VorstellungsauslastungAnzeigen`
- Akzeptanztests: `acceptance-tests/vorstellungsauslastung-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
