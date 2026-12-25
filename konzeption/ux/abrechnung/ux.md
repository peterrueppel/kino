---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Abrechnung

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinomanager | Sehen, wie gut Vorstellungen laufen | Desktop, mehrmals je Woche |
| Kinoadmin | Beendete Kinowoche an die Buchhaltung geben | Desktop, einmal je Woche |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Auslastung | Zahlen je Vorstellung | `AuslastungAnzeigen` | Hauptnavigation |
| Wochenabrechnung | Kinowoche abrechnen | `WochenabrechnungErstellen` | Hauptnavigation |

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `AuslastungAnzeigen` | Öffnen der Seite oder „Anzeigen“ | Von und Bis, vorbelegt mit der laufenden Kinowoche | Tabelle mit verkauften Kinokarten, Plätzen, Auslastung und Einnahmen, auch für abgesetzte Vorstellungen. Deren Titel ist durchgestrichen und mit „Abgesetzt“ gekennzeichnet. Auf dem Handy steht jede Vorstellung als eigener Block |
| `WochenabrechnungErstellen` | „Abrechnen“ | Erster Tag vorbelegt mit der zuletzt beendeten Kinowoche, danach Rückfrage. Sie nennt die ganze Kinowoche („vom 07.01. bis 13.01.2027“) und dass spätere Rückgaben aus schon abgerechneten Kinowochen abgezogen werden. Ein falscher Tag wird schon vor der Rückfrage abgelehnt | „Die Kinowoche ab 07.01.2027 ist abgerechnet.“ |

## Zustände und Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/abrechnung/ui/fehlertexte.ts`. Sie stehen am betroffenen Datumsfeld, das den Fokus erhält, technische Fehler stehen über der Tabelle oder dem Formular.

| Zustand | Text |
|---|---|
| Auslastung lädt | Auslastung wird geladen … |
| Auslastung leer | In diesem Zeitraum gibt es keine Vorstellungen. |
| Auslastung nicht geladen | Die Auslastung konnte nicht geladen werden. (mit „Erneut versuchen“) |
| Von oder Bis fehlt | Wähle einen Tag. Zahlen des vorigen Zeitraums verschwinden |
| Bis liegt vor Von | Der Zeitraum ist ungültig. Das Ende darf nicht vor dem Beginn liegen. |
| erster Tag fehlt | Wähle den ersten Tag der Kinowoche. |
| `KinowocheBeginntNichtAmDonnerstag` | Eine Kinowoche beginnt am Donnerstag. Wähle einen Donnerstag. |
| `KinowocheNichtBeendet` | Diese Kinowoche ist noch nicht zu Ende. |
| `KinowocheBereitsAbgerechnet` | Diese Kinowoche ist schon abgerechnet. |
| Abrechnen technisch gescheitert | Es ist unklar, ob die Kinowoche abgerechnet wurde. Versuche es noch einmal. Steht dann „schon abgerechnet“, hat es geklappt. |

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Nach einem technischen Fehler heißt es „unklar“ | „es wurde nichts übergeben“ | Vorschlag Claude: Geht nur die Antwort verloren, ist die Kinowoche schon abgerechnet. Ein zweiter Versuch schadet nicht |
| 2026-12-25 | Ein falscher Tag wird vor der Rückfrage abgelehnt | erst nach „Verbindlich abrechnen“ | Vorschlag Claude: Niemand soll etwas verbindlich bestätigen, das nicht geht |
| 2026-12-25 | Die Auslastung hat keine Summenzeile | Summe in der Oberfläche bilden | Vorschlag Claude: Das Modell kennt nur Zahlen je Vorstellung |

## Offen
- Es gibt keine Übersicht der schon abgerechneten Kinowochen, das Modell hat dafür keine Abfrage.
