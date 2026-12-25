---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Anmeldung

Die Anmeldung gehört zu keinem fachlichen Kontext und hat keine Operation im Modell. Wer was darf, ergibt sich aus den Akteuren der Driving Ports.

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinomanager, Kinoadmin | Schnell zu den eigenen Seiten | Annahme: eigenes Gerät, einmal am Tag |
| Kassenmitarbeiter, Einlasser | Zu Beginn der Schicht anmelden, danach nicht mehr daran denken | Annahme: gemeinsames Gerät, Zeitdruck |
| Kinobesucher | Ohne Anmeldung kaufen | |

## Rollen und Seiten
Jede Rolle sieht in der Hauptnavigation nur ihre Seiten. ● = Einstieg nach der Anmeldung, ✓ = erlaubt.

| Seite | ohne Anmeldung | Kinomanager | Kinoadmin | Kassenmitarbeiter | Einlasser |
|---|---|---|---|---|---|
| Wochenplan, Kinokarten kaufen, Meine Kinokarten | ● | ✓ | ✓ | ✓ | ✓ |
| Wochenplanung | | ● | | | |
| Filme | | ✓ | | | |
| Auslastung | | ✓ | | | |
| Säle | | | ● | | |
| Wochenabrechnung | | | ✓ | | |
| Kasse | | | | ● | |
| Kinokarten zurücknehmen | | | | ✓ | |
| Einlass | | | | | ● |
| Ablaufpläne | | ✓ | ✓ | ✓ | ✓ |

- Im Testbetrieb gibt es zusätzlich den Benutzer `admin` mit allen vier Rollen. Er sieht alle Seiten und beginnt bei der Wochenplanung.
- Das Backend prüft dieselben Regeln bei jeder Operation, nicht nur die Oberfläche.
- Verkauf, Barzahlung und Rückgabe mit dem Vertriebsweg KASSE sind nur Kassenmitarbeitern erlaubt.
- Die Übersicht der Kasse ist nicht öffentlich abrufbar. Öffentlich ist nur die Auslastung kommender Vorstellungen in Prozent, sie steht im Wochenplan.

## Seiten
| Seite | Zweck | Erreichbar über |
|---|---|---|
| Anmelden | Mitarbeiter melden sich an | eigene Adresse, oder beim Öffnen einer geschützten Seite |

## Navigation
- Die Startadresse zeigt Kinobesuchern den Wochenplan. Bisher führte sie in die Wochenplanung.
- Von den Seiten für Kinobesucher führt weiter kein Verweis zur Anmeldung.
- Wer ohne Anmeldung eine geschützte Seite öffnet, kommt nach der Anmeldung genau dorthin zurück, sonst zum Einstieg der eigenen Rolle.
- Oben rechts stehen der Benutzer und „Abmelden“. Danach erscheint wieder die Anmeldung.

## Anmelden: Zustände und Fehler
| Fall | Text | Ausweg |
|---|---|---|
| lädt | Du wirst angemeldet … | |
| Angabe fehlt | Gib deinen Benutzernamen ein. / Gib dein Passwort ein. (am Feld) | |
| falsche Angaben | Benutzername oder Passwort ist falsch. | Das Passwortfeld ist leer und hat den Fokus |
| zu viele Versuche | Zu viele Fehlversuche. Warte eine Minute und versuche es dann noch einmal. | |
| technischer Fehler | Die Anmeldung ist gerade nicht möglich. Versuche es noch einmal. | Eingaben bleiben stehen |
| Anmeldung abgelaufen | Deine Anmeldung ist abgelaufen. Melde dich neu an. | danach zurück zur vorigen Seite |
| Seite einer anderen Rolle | Diese Seite gehört nicht zu deinen Aufgaben. | Verweis zum eigenen Einstieg |

## Barrierefreiheit
- Der Fokus steht beim Öffnen im ersten Feld, nach einem Fehler im betroffenen.
- Meldungen werden für Screenreader angekündigt. Passwortverwaltung und Einfügen sind möglich.

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Benutzername und Passwort, Entwurf `anmelden.html` | Rolle antippen und PIN | Vorschlag Claude, vom Menschen gewählt. Eine PIN ist leichter zu erraten, ein späterer Anmeldedienst passt besser dazu |
| 2026-12-25 | Alle vier Rollen sehen die Ablaufpläne | eigene Rolle Betriebsmitarbeiter | ebenso, keine fünfte Rolle |
| 2026-12-25 | Ein Benutzer kann mehrere Rollen haben und sieht dann die Seiten aller seiner Rollen | genau eine | ebenso |
| 2026-12-25 | Die Startadresse zeigt den Wochenplan für Kinobesucher, das Personal beginnt unter `/anmelden` | Wochenplanung wie bisher, Verweis auf den Seiten für Kinobesucher | ebenso |
| 2026-12-25 | Eine Anmeldung gilt 8 Stunden ohne Aktivität | kürzer, unbegrenzt | ebenso, etwa eine Schicht |
