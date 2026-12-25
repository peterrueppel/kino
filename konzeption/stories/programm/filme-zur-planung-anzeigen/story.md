# Filme zur Planung anzeigen

**Als** Kinomanager
**möchte ich** alle Filme mit ihren Verleihvorgaben und ihrer Werbung sehen,
**damit** ich bei der Planung weiß, was ich beachten muss und wie lange ein Film den Saal belegt.

## Beschreibung
Der Kinomanager sieht alle Filme, nach Titel sortiert. Zu jedem Film stehen Titel, Laufzeit, Altersfreigabe, Verleihvorgaben, Werbung und die Dauer als Filmvorstellung. Gibt es noch keine Filme, ist die Liste leer.

## Regeln
- Die Dauer als Filmvorstellung ist Werbung plus 10 Minuten Eisverkauf plus Laufzeit.
- Die Titel werden Wort für Wort sortiert, „Der Pate“ steht vor „Derby“.
- Filme mit gleichem Titel erscheinen beide.

## Bezug
- Kontext: Programm
- Operation: `FilmeZurPlanungAnzeigen`
- Akzeptanztests: `acceptance-tests/filme-zur-planung-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts
