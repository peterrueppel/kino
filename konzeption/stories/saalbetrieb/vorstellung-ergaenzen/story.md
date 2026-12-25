# Vorstellung ergänzen

**Als** Kino
**möchte ich** eine Zusatzvorstellung in den Tagesablauf aufnehmen,
**damit** sie im Plan nicht fehlt.

## Beschreibung
Ausgelöst durch `ZusatzvorstellungGeplant`. Gibt es für Saal und Tag noch keinen Tagesablauf, wird er zuerst erstellt.

## Regeln
- INV-1: Ablaufpunkte überschneiden sich nicht.

## Bezug
- Kontext: Saalbetrieb
- Operation: `VorstellungErgaenzen`
- Akzeptanztests: `acceptance-tests/vorstellung-ergaenzen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
