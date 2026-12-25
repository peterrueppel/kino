# Wochenplan anzeigen

**Als** Kinobesucher
**möchte ich** den freigegebenen Wochenplan sehen,
**damit** ich weiß, was in dieser und der kommenden Kinowoche läuft.

## Beschreibung
Der Kinobesucher sieht die öffentlichen, nicht abgesetzten Vorstellungen der Kinowoche, die noch kommen, nach Beginn sortiert. Darüber stehen die Filmplakate der Filme, die in dieser Kinowoche noch laufen.

## Regeln
- Geschlossene und abgesetzte Vorstellungen fehlen.
- Eine Vorstellung fehlt, sobald sie begonnen hat.
- Ein Entwurf gilt als unbekannt.
- Jeder Film erscheint bei den Filmplakaten einmal, gleich wie viele Vorstellungen er hat. Ohne Filmplakat steht dort nur sein Titel.

## Bezug
- Kontext: Programm
- Operation: `WochenplanAnzeigen`
- Akzeptanztests: `acceptance-tests/wochenplan-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
