---
status: entwurf
---

# UX Saalbetrieb

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Betriebsmitarbeiter | Wissen, wann in welchem Saal was beginnt | Annahme: Tablet oder Ausdruck, täglich |
| Einlasser | Kinokarten schnell prüfen | Handy mit Kamera oder ein Gerät mit Scanner, der wie eine Tastatur arbeitet, hoher Zeitdruck |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Ablaufpläne | Ablauf eines Tages für alle Säle oder einen | `GesamtablaufplanAnzeigen`, `TagesablaufplanAnzeigen` | Hauptnavigation |
| Einlass | Kinokarten scannen | `KinokarteEntwerten`, `GesamtablaufplanAnzeigen` | Hauptnavigation |

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `GesamtablaufplanAnzeigen` | Öffnen der Seite, Wahl des Tages | Je Saal eine Tabelle mit Beginn und Ende, Sonderveranstaltungen sind markiert, „Drucken“ | |
| `TagesablaufplanAnzeigen` | Wahl eines Saals | nur dieser Saal | |
| `KinokarteEntwerten` | Scan mit der Kamera, einem Scanner oder Eingabe der Kartennummer | Mit der Kamera: siehe `kinokarte-entwerten.md`. Mit Scanner oder von Hand: Vorher einmal Tag und Vorstellung wählen. Nach jedem Scan ist das Feld leer und hat den Fokus. Weitere Scans sind auch während einer Prüfung möglich, sie werden nacheinander geprüft | „Zutritt“ oder „Kein Zutritt“ mit Grund, groß dargestellt, dazu die Kartennummer. Bei schnellen Scans bleiben alle Ergebnisse stehen, bis nach der letzten Prüfung neu gescannt wird |

## Zustände und Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/saalbetrieb/ui/fehlertexte.ts`. Ein Tag ohne Vorstellungen zeigt „An diesem Tag gibt es keine Vorstellungen.“

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Einlass mit der Kamera: Nach „Zutritt“ scannt sie von selbst weiter, nach „Kein Zutritt“ erst auf Knopfdruck (`kinokarte-entwerten.md`, freigegeben) | nach jeder Kinokarte anhalten (Variante B) | Vorschlag Claude: Die meisten Kinokarten sind gültig, vor Beginn zählt das Tempo |

## Offen
- Kein Ton beim Prüfen mit Scanner oder von Hand, nur mit der Kamera.
