# Film anlegen

**Als** Kinomanager
**möchte ich** einen Film anlegen,
**damit** ich ihn später in Wochenplänen verwenden kann.

## Beschreibung
Der Kinomanager erfasst Titel, Laufzeit und Altersfreigabe. Danach gibt es den Film ohne Verleihvorgaben und Werbung. Gleiche Titel sind erlaubt.

## Regeln
- INV-1: Die Laufzeit ist positiv und höchstens 6 Stunden.
- INV-2: Der Titel ist nicht leer.

## Bezug
- Kontext: Programm
- Operation: `FilmAnlegen`
- Akzeptanztests: `acceptance-tests/film-anlegen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts
