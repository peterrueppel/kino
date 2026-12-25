---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Programm

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinomanager | Filme vorab pflegen, den Wochenplan einer Kinowoche erstellen, freigeben und bei Bedarf ändern | Desktop und Tablet. Filme werden vorab gepflegt, vor der Planung. Häufigkeit und Zeitdruck nicht erhoben |
| Kinobesucher | Sehen, was in dieser und der kommenden Kinowoche läuft | Annahme: auch auf dem Handy, gelegentlich |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Filme | Alle Filme sehen und pflegen | `FilmeZurPlanungAnzeigen`, `FilmAnlegen`, `FilmKorrigieren`, `VerleihvorgabeErfassen`, `WerbungZuordnen` | Hauptnavigation |
| Wochenplanung | Wochenplan einer Kinowoche erstellen und ändern | `WochenplanungAnzeigen`, `WochenplanAnlegen`, `VorstellungPlanen`, `VorstellungEntfernen`, `WochenplanFreigeben`, `VorstellungAbsetzen`, `ZusatzvorstellungPlanen`, `SaeleZurPlanungAnzeigen`, `FilmeZurPlanungAnzeigen` | Hauptnavigation, Einstieg des Kinomanagers |
| Wochenplan | Öffentlicher, freigegebener Wochenplan | `WochenplanAnzeigen` | Eigener Einstieg für Kinobesucher |

## Navigation
- Der Kinomanager hat eine Hauptnavigation mit **Wochenplanung** und **Filme**. Einstieg ist die Wochenplanung der aktuellen Kinowoche.
- Die Kinowoche wird in der Wochenplanung vor- und zurückgeblättert. Gibt es noch keinen Wochenplan, bietet die leere Seite „Wochenplan anlegen“ an.
- Fehlt beim Planen ein Film, führt ein Verweis zur Seite Filme.
- Kinobesucher sehen nur den Wochenplan und wechseln zwischen dieser und der kommenden Kinowoche. Von dort führt kein Weg in die Planung.

## Gemeinsame Muster
- **Bedienung:** Alles geht mit Tastatur und mit Berührung. Keine Funktion hängt am Überfahren mit der Maus, Ziele sind mindestens 44 × 44 Pixel.
- **Breite:** Listen nutzen die volle Breite. Ein neues Element wird in einem Dialog über der Liste angelegt. Stehen auf einer Seite Liste und Bearbeitung nebeneinander, dann auf schmalen Bildschirmen (Tablet hochkant) untereinander.
- **Formulare:** Beschriftung dauerhaft über dem Feld. Geprüft wird beim Absenden.
- **Fehler:** am betroffenen Feld, sonst über dem Formular. Die Eingaben bleiben erhalten.
- **Rückmeldung:** Eine Meldung auf der Seite bestätigt den Erfolg und wird für Screenreader angekündigt. Das neue oder geänderte Element ist in der Liste hervorgehoben.
- **Bestätigung:** nur vor Schritten, die sich nicht zurücknehmen lassen (Wochenplan freigeben, Vorstellung absetzen).
- **Technischer Fehler:** Meldung mit „Erneut versuchen“.
- **Zeiten:** Ortszeit des Kinos. Dauern in Minuten, bei Bedarf mit Sekunden.

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-24 | Film anlegen als Dialog über der Filmliste | Formular dauerhaft neben der Liste | Liste in voller Breite, Anlegen auch auf dem Tablet sofort erreichbar, Platz für spätere Aktionen am Film |
| 2026-12-25 | Filmliste als Tabelle mit den Eckdaten in der Zeile, Verleihvorgaben und Werbespots aufklappbar, ohne Suche | alles direkt in der Zeile, Suche und Filter | 10 bis 30 Filme, Wichtiges auf einen Blick |
| 2026-12-25 | Spalte „Verleihvorgaben und Werbung“, Titel Wort für Wort sortiert, Dauern bei Bedarf mit Sekunden | „Vorgaben und Werbung“, Leerzeichen ignorieren, nur ganze Minuten | Vorschlag Claude, vom Menschen gewählt |
