---
status: entwurf
---

# UX Abrechnung

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinomanager | Sehen, wie gut Vorstellungen laufen | Annahme: Desktop, mehrmals je Woche |
| Kinoadmin | Beendete Kinowoche an die Buchhaltung geben | Annahme: Desktop, einmal je Woche |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Auslastung | Zahlen je Vorstellung | `AuslastungAnzeigen` | Hauptnavigation |
| Wochenabrechnung | Kinowoche abrechnen | `WochenabrechnungErstellen` | Hauptnavigation |

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `AuslastungAnzeigen` | Öffnen der Seite oder „Anzeigen“ | Von und Bis, vorbelegt mit der laufenden Kinowoche | Tabelle mit verkauften Kinokarten, Plätzen, Auslastung und Einnahmen, auch für abgesetzte Vorstellungen. Deren Titel ist durchgestrichen und mit „Abgesetzt“ gekennzeichnet |
| `WochenabrechnungErstellen` | „Abrechnen“ | Erster Tag vorbelegt mit der zuletzt beendeten Kinowoche, danach Rückfrage. Spätere Rückgaben früherer Wochen werden ohne Hinweis mit abgezogen | „Die Kinowoche ab 07.01.2027 ist abgerechnet.“ |

## Zustände und Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/abrechnung/ui/fehlertexte.ts`. Sie stehen am betroffenen Datumsfeld, das den Fokus erhält, technische Fehler über dem Formular. Ohne Vorstellungen zeigt die Auslastung „In diesem Zeitraum gibt es keine Vorstellungen.“

## Offen
- Es gibt keine Übersicht der schon abgerechneten Kinowochen, das Modell hat dafür keine Abfrage.
