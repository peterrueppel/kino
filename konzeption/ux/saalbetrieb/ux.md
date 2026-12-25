---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Saalbetrieb

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Betriebsmitarbeiter | Wissen, wann in welchem Saal was beginnt | Tablet oder Ausdruck, täglich |
| Einlasser | Kinokarten schnell prüfen | Handy mit Kamera oder ein Gerät mit Scanner, der wie eine Tastatur arbeitet, hoher Zeitdruck |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Ablaufpläne | Ablauf eines Tages für alle Säle oder einen | `GesamtablaufplanAnzeigen`, `TagesablaufplanAnzeigen` | Hauptnavigation |
| Einlass | Kinokarten scannen | `KinokarteEntwerten`, `GesamtablaufplanAnzeigen` | Hauptnavigation |

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `GesamtablaufplanAnzeigen` | Öffnen der Seite, Wahl des Tages | Je Saal eine Tabelle mit Beginn und Ende, Sonderveranstaltungen sind unter dem Titel markiert, „Drucken“. Der Ausdruck nennt den Tag, „Ablaufpläne, Freitag, 08.01.2027“ | |
| `TagesablaufplanAnzeigen` | Wahl eines Saals | nur dieser Saal | |
| `KinokarteEntwerten` | Scan mit der Kamera, einem Scanner oder Eingabe der Kartennummer | Mit der Kamera: siehe `kinokarte-entwerten.md`. Mit Scanner oder von Hand: Vorher einmal Tag und Vorstellung wählen. Nach jedem Scan ist das Feld leer und hat den Fokus, auch wenn noch keine Vorstellung gewählt ist. Dann bleibt der Hinweis stehen und die Kinokarte wird später neu gescannt. Weitere Scans sind auch während einer Prüfung möglich, sie werden nacheinander geprüft | „Zutritt“ oder „Kein Zutritt“ mit Grund, groß dargestellt, „Zutritt“ in Grün, dazu die Kartennummer und derselbe Ton wie mit der Kamera, abschaltbar mit „Ton an“. Bei schnellen Scans bleiben alle Ergebnisse stehen, bis nach der letzten Prüfung neu gescannt wird |

## Zustände und Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/saalbetrieb/ui/fehlertexte.ts`.

| Zustand | Text |
|---|---|
| Ablaufplan lädt, auf beiden Seiten | Ablaufplan wird geladen … |
| Tag ohne Vorstellungen, auf beiden Seiten | An diesem Tag gibt es keine Vorstellungen. |
| Ablaufplan nicht geladen, auf beiden Seiten | Der Ablaufplan konnte nicht geladen werden. (mit „Erneut versuchen“) |
| kein Ablaufplan für den Saal | Für diesen Saal gibt es an diesem Tag keinen Ablaufplan. |
| Vorstellung fehlt | Wähle zuerst die Vorstellung. |
| Kartennummer fehlt | Gib die Kartennummer ein. (am Feld) |

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Einlass mit der Kamera: Nach „Zutritt“ scannt sie von selbst weiter, nach „Kein Zutritt“ erst auf Knopfdruck (`kinokarte-entwerten.md`, freigegeben) | nach jeder Kinokarte anhalten (Variante B) | Vorschlag Claude: Die meisten Kinokarten sind gültig, vor Beginn zählt das Tempo |
| 2026-12-25 | Grün und Ton gelten auch mit dem Scanner | Ton nur mit der Kamera | Vorschlag Claude: Der Einlasser muss nicht nach jedem Scan auf den Bildschirm sehen |
| 2026-12-25 | Die Vorstellung wird am Einlass von Hand gewählt | Vorauswahl nach Uhrzeit | Vorschlag Claude: Bei zwei Sälen mit ähnlichem Beginn träfe sie die falsche |
