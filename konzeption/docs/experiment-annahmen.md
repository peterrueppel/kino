# Experiment „Alle Stories“: Annahmen

> Branch `experiment/alle-stories`, begonnen am 2026-12-25. Dieses Experiment setzt alle noch offenen Operationen der fünf
> Kontexte ohne Rückfragen um. Wo sonst der Mensch entscheidet, steht hier die getroffene Annahme.
> Die fachlichen Annahmen in den `notes.md` der Kontexte (A1, A2, …) gelten unverändert und werden hier nicht wiederholt.
>
> **Wegwerfen:** `git checkout main && git branch -D experiment/alle-stories`. Auf `main` wurde nichts geändert.

## Vorgehen
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| V1 | „Alle noch folgenden Stories“ meint jede Operation der Driving Ports aller fünf Kontexte, die auf `main` noch nicht umgesetzt ist, auch die mit Akteur `system` | Als Datei gab es nur die zwei schon umgesetzten Stories. Die übrigen entstehen hier aus Modell und `notes.md` |
| V2 | Die Freigabe der UX-Spezifikationen durch den Menschen entfällt im Experiment. Neue Spezifikationen bleiben auf `status: entwurf` | Das Gate der Phase UX ist damit **bewusst nicht erfüllt**. Vor einer Übernahme nach `main` nachholen |
| V3 | Je Kontext eine knappe UX-Beschreibung in `ux.md`, keine Varianten und keine klickbaren Entwürfe | Umfang. Die laufende Oberfläche dient als Entwurf |
| V4 | Commits je Block zusammengehöriger Operationen statt je Operation | Die Operationen teilen Aggregat und Seite. Jeder Commit ist ein lauffähiger Stand |

## Modell
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| M1 | `KinokarteAnsicht` erhält `vorstellungId` | Modelllücke: `KinokartenZurueckgeben` richtet sich an die Vorstellung, der Kinobesucher kennt aber nur die Auftragsnummer |
| M2 | `TagesablaufplanAnzeigen` scheitert mit `TagesablaufUnbekannt`, wenn es für Saal und Tag keinen Tagesablauf gibt | Modelllücke: Das Ergebnis braucht einen Saalnamen, den es dann nicht gibt |

## Fachliches Verhalten
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| F1 | Eine leere Verleihvorgabe und ein leerer Saalname werden als ungültige Eingabe abgelehnt | Im Modell steht keine Regel. Leere Angaben sind für niemanden nützlich |
| F2 | Zwei Säle dürfen gleich heißen | Im Modell nicht ausgeschlossen |
| F3 | Ein eigener Titel aus Leerzeichen gilt beim Planen als nicht angegeben | Führt zu `FilmOderTitelFehlt` |
| F4 | Beginnen Vorstellungen gleichzeitig, wird nach Saalname sortiert | Im Modell steht nur „nach Beginn“ |

## Technik
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| T1 | Die neuen Controller geben Read Models direkt zurück. Kennungen und Dezimalzahlen formt ein gemeinsames Modul nach Vertrag | Weniger doppelte Klassen als mit eigenen Antwort-Typen je Schema wie bei `FilmAuswahl` |
| T2 | Externe Werbung und Presse sind simuliert, der Wochenplan wird nur protokolliert | Es gibt keine Schnittstellenbeschreibung |
| T3 | Szenarien mit `@nur-fachlich` laufen im Backend, aber nicht durch die Oberfläche | Die Oberfläche lässt den Fall gar nicht zu, oder er hat keinen menschlichen Akteur |
| T4 | Die ausführlichen Szenarien in den `notes.md` von *Programm* bleiben stehen, die Feature-Dateien enthalten eine Auswahl | Die Methodik verlangt sonst, sie zu verschieben |
