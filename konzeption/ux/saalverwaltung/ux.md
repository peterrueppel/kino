---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Saalverwaltung

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinoadmin | Säle einrichten und Umbauten rechtzeitig eintragen | Desktop, selten, ohne Zeitdruck |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Säle | Alle Säle mit ihren Bestuhlungen sehen, einrichten und umbauen | `SaeleAnzeigen`, `SaalEinrichten`, `SaalUmbauen` | Hauptnavigation |

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `SaeleAnzeigen` | Öffnen der Seite | Tabelle, je Bestuhlung „ab 01.01.2027: 10 Reihen, 120 Plätze“, bei einer Reihe oder einem Platz in der Einzahl | |
| `SaalEinrichten` | „Neuer Saal“ | Dialog mit Name, erstem Tag und Reihen von vorne nach hinten. „Reihe hinzufügen“ zählt die Bezeichnung weiter und übernimmt die Platzzahl, „Entfernen“ nimmt eine Reihe weg. „Abbrechen“ schließt ohne zu speichern | „Saal „Saal 1“ wurde eingerichtet.“ |
| `SaalUmbauen` | „Umbauen“ in der Zeile | derselbe Dialog ohne Name, vorbelegt mit den Reihen der letzten Bestuhlung. Über dem Formular steht: „Schon freigegebene Vorstellungen in diesem Saal werden ab dem ersten Tag abgesetzt und verkaufte Kinokarten erstattet. Das lässt sich nicht rückgängig machen.“ | „Der Umbau von „Saal 1“ ab 01.07.2027 ist gespeichert.“ |

## Zustände und Fehler
| Fall | Text |
|---|---|
| lädt | Säle werden geladen … |
| leer | Noch keine Säle eingerichtet. Mit „Neuer Saal“ richtest du den ersten ein. |
| Laden gescheitert | Die Säle konnten nicht geladen werden. (mit „Erneut versuchen“) |
| `SaalnameBereitsVergeben` | Es gibt schon einen Saal mit diesem Namen. Wähle einen anderen Namen. |
| `UmbauAmSelbenTagVorhanden` | Für diesen Tag gibt es schon eine Bestuhlung. Wähle einen anderen ersten Tag. |
| Name fehlt | Gib den Namen des Saals ein. |
| erster Tag fehlt | Wähle den ersten Tag. |
| Bezeichnung einer Reihe fehlt oder kommt doppelt vor | Gib eine Bezeichnung ein. / Diese Bezeichnung gibt es schon. |
| Plätze fehlen oder sind keine ganze Zahl ab 1 | Mindestens 1 Platz. |
| keine Reihe | Ein Saal braucht mindestens eine Reihe. |
| vom Backend als ungültig abgelehnt | Prüfe deine Angaben: Name und erster Tag dürfen nicht fehlen, jede Reihe braucht eine eigene Bezeichnung und mindestens 1 Platz. |
| Speichern gescheitert | Der Saal konnte nicht gespeichert werden. Deine Eingaben bleiben erhalten. |

Fehler stehen am betroffenen Feld, das erste fehlerhafte Feld erhält den Fokus. Was zu keinem Feld gehört, steht über dem Formular. Die Eingaben bleiben erhalten. Nach dem Speichern ist der eingerichtete oder umgebaute Saal in der Tabelle hervorgehoben.

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Der Dialog „Umbauen“ weist auf die Folgen für freigegebene Vorstellungen hin, ohne ihre Anzahl | kein Hinweis | Vorschlag Claude: Ein falsches Datum löst sonst unbemerkt Erstattungen aus. Die Anzahl bräuchte eine Modelländerung |
