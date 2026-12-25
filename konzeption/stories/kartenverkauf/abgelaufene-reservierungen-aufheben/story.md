# Abgelaufene Reservierungen aufheben

**Als** Kino
**möchte ich** liegengebliebene Reservierungen regelmäßig entfernen,
**damit** keine alten Daten übrig bleiben.

## Beschreibung
Wird jede Minute zeitgesteuert ausgelöst. Die Plätze sind schon mit dem Ablauf wieder frei.

## Regeln
- INV-5: Eine Reservierung gilt 10 Minuten.

## Bezug
- Kontext: Kartenverkauf
- Operation: `AbgelaufeneReservierungenAufheben`
- Akzeptanztests: `acceptance-tests/abgelaufene-reservierungen-aufheben.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
