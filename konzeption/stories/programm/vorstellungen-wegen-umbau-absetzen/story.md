# Vorstellungen wegen Umbau absetzen

**Als** System nach einer Meldung der Saalverwaltung
**möchte ich** Vorstellungen absetzen, die mit einer älteren Bestuhlung veröffentlicht sind,
**damit** keine Kinokarten für Plätze gelten, die es nicht mehr gibt.

## Beschreibung
Nach einem Saalumbau setzt *Programm* alle betroffenen Vorstellungen freigegebener Wochenpläne ab dem Umbautag ab.

## Regeln
- INV-5: Begonnene und schon abgesetzte Vorstellungen bleiben unberührt.
- Entwürfe bleiben unberührt.
- Eine Wiederholung ist unschädlich.

## Bezug
- Kontext: Programm
- Operation: `VorstellungenWegenUmbauAbsetzen`
- Akzeptanztests: `acceptance-tests/vorstellungen-wegen-umbau-absetzen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
