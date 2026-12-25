# Tagesablauf erstellen

**Als** Kino
**möchte ich** aus dem freigegebenen Wochenplan Tagesabläufe ableiten,
**damit** der Saalbetrieb minutengenaue Pläne hat.

## Beschreibung
Ausgelöst durch `WochenplanFreigegeben`, ein Tagesablauf je Saal und Tag. Eine Vorstellung gehört zu dem Tag, an dem sie beginnt.

## Regeln
- INV-1: Ablaufpunkte überschneiden sich nicht.

## Bezug
- Kontext: Saalbetrieb
- Operation: `TagesablaufErstellen`
- Akzeptanztests: `acceptance-tests/tagesablauf-erstellen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
