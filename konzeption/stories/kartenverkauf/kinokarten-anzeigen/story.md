# Kinokarten anzeigen

**Als** Kinobesucher
**möchte ich** die Kinokarten zu meiner Auftragsnummer sehen,
**damit** ich sie ausdrucken oder am Einlass vorzeigen kann.

## Beschreibung
Wer die Auftragsnummer kennt, sieht alle Kinokarten des Kaufs mit Titel, Beginn, Sitzplatz und Zustand. Online merkt sich der Browser die letzte Auftragsnummer, bis der Tab geschlossen wird.

## Regeln
- Eine unbekannte Auftragsnummer wird abgelehnt (`AuftragUnbekannt`).

## Bezug
- Kontext: Kartenverkauf
- Operation: `KinokartenAnzeigen`
- Akzeptanztests: `acceptance-tests/kinokarten-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
