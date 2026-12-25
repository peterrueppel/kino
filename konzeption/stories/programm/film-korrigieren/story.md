# Film korrigieren

**Als** Kinomanager
**möchte ich** Titel, Laufzeit und Altersfreigabe eines Films korrigieren,
**damit** falsch erfasste Angaben nicht in neue Vorstellungen gelangen.

## Beschreibung
Der Kinomanager ersetzt die drei Angaben eines Films. Verleihvorgaben und Werbung bleiben. Bereits geplante Vorstellungen behalten Titel, Altersfreigabe und Ende.

## Regeln
- INV-1: Die Laufzeit ist positiv und höchstens 6 Stunden.
- INV-2: Der Titel ist nicht leer.

## Bezug
- Kontext: Programm
- Operation: `FilmKorrigieren`
- Akzeptanztests: `acceptance-tests/film-korrigieren.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
