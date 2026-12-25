---
status: entwurf
---

# UX Saalbetrieb

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Betriebsmitarbeiter | Wissen, wann in welchem Saal was beginnt | Annahme: Tablet oder Ausdruck, täglich |
| Einlasser | Kinokarten schnell prüfen | Annahme: Gerät mit Scanner, der wie eine Tastatur arbeitet, hoher Zeitdruck |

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
| `KinokarteEntwerten` | Scan oder Eingabe der Kartennummer | Vorher einmal Tag und Vorstellung wählen. Nach jedem Scan ist das Feld leer und hat den Fokus. Weitere Scans sind auch während einer Prüfung möglich, sie werden nacheinander geprüft | „Zutritt“ oder „Kein Zutritt“ mit Grund, groß dargestellt, dazu die Kartennummer. Bei schnellen Scans bleiben alle Ergebnisse stehen, bis nach der letzten Prüfung neu gescannt wird |

## Zustände und Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/saalbetrieb/ui/fehlertexte.ts`. Ein Tag ohne Vorstellungen zeigt „An diesem Tag gibt es keine Vorstellungen.“

## Offen
- Kein Ton als Rückmeldung beim Scannen und kein Scannen mit der Kamera.
