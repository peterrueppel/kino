# Filmplakat zuordnen

**Als** Kinomanager
**möchte ich** einem Film sein Filmplakat zuordnen,
**damit** Kinobesucher im Wochenplan sehen, welche Filme laufen.

## Beschreibung
Der Kinomanager gibt an, wo das Filmplakat im Internet liegt. Es ersetzt das bisherige, ohne Angabe wird es entfernt. Bereits geplante Vorstellungen behalten ihres. Das neue gilt für alle, die danach geplant werden.

## Regeln
- Die Adresse ist eine vollständige https-Adresse mit höchstens 2000 Zeichen, sonst ist die Eingabe ungültig.
- Fachliche Fehler gibt es nicht.

## Bezug
- Kontext: Programm
- Operation: `FilmplakatZuordnen`
- Akzeptanztests: `acceptance-tests/filmplakat-zuordnen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts (A19, offene Frage 7)
