# Vorstellung planen

**Als** Kinomanager
**möchte ich** eine Vorstellung in den Entwurf eines Wochenplans aufnehmen,
**damit** das Programm der Kinowoche entsteht.

## Beschreibung
Der Kinomanager wählt Art, Saal und Beginn, dazu einen Film oder einen eigenen Titel mit Dauer. Das Ende ergibt sich daraus.

## Regeln
- INV-1: Nicht abgesetzte Vorstellungen im selben Saal überschneiden sich nicht, einschließlich 20 Minuten Reinigungspause. Das gilt auch gegenüber den Nachbarwochen.
- INV-2: Jede Vorstellung beginnt innerhalb der Kinowoche.
- INV-3: Geplant wird nur im Entwurf.
- INV-6: Entweder ein Film oder ein eigener Titel mit Dauer; eine Filmvorstellung hat immer einen Film.
- INV-7: Filmvorstellung und Konzert haben einen Kartenpreis, geschlossene Veranstaltungen keinen.
- INV-8: Eine Vorstellung dauert länger als null und höchstens 24 Stunden.
- INV-11: Werbung und 10 Minuten Eisverkauf gibt es nur bei einer Filmvorstellung.

## Bezug
- Kontext: Programm
- Operation: `VorstellungPlanen`
- Akzeptanztests: `acceptance-tests/vorstellung-planen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
