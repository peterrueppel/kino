---
status: freigegeben
freigegeben: 2026-12-25
---

# VorstellungenZumVerkaufAnzeigen

- **Akteur und Ziel:** Der Kassenmitarbeiter findet schnell die gewünschte Vorstellung, sieht, wie voll sie ist, und beginnt den Verkauf.
- **Seite:** Kasse: Vorstellung wählen
- **Auslöser:** „Kasse“ in der Hauptnavigation

## Ablauf
1. Die Seite zeigt die Vorstellungen von heute, nach Beginn sortiert.
2. „Voriger Tag“ und „Nächster Tag“ blättern tageweise, „Heute“ führt zurück. Der Tag steht in der Adresse, damit Zurück und Lesezeichen funktionieren.
3. „Verkaufen“ öffnet den Belegungsplan der Vorstellung.

## Angaben und Eingaben
| Element | Quelle im Modell | Beschriftung | Darstellung, Vorbelegung, Hilfe |
|---|---|---|---|
| Tag | `tag` | „Heute, Freitag, 25.12.2026“, sonst ohne „Heute“ | vorbelegt mit heute, in der Ortszeit des Kinos |
| Titel | `titel` | Vorstellung | |
| Beginn | `beginn` | Beginn | Uhrzeit |
| Verkauf | `buchbar`, `auslastungProzent` | Kinokarten | „Verkaufen“. Hat die Vorstellung begonnen: „Hat begonnen“, die Zeile ist blasser. Bei 100 %: „Ausgebucht“ |
| Auslastung | `auslastungProzent` | Auslastung | Balken und Prozentzahl. Blau bei 0 %, grün unter 75 %, orange ab 75 %, rot bei 100 % |
| Saal | `saalName` | Saal | |
| Altersfreigabe | `altersfreigabe` | Altersfreigabe | „FSK 16“, leer ohne Film |
| Kartenpreis | `kartenpreis` | Kartenpreis | |

Auf schmalen Bildschirmen steht jede Vorstellung als eigener Block, wie im Wochenplan.

## Zustände
| Zustand | Was der Akteur sieht | Was er tun kann |
|---|---|---|
| Ausgangslage | Vorstellungen von heute | blättern, verkaufen |
| lädt | „Vorstellungen werden geladen …“, die Vorstellungen des vorigen Tages sind sofort weg | weiterblättern |
| leer | „An diesem Tag gibt es keine Vorstellungen, für die Kinokarten verkauft werden.“ | blättern |
| Erfolg | wie Ausgangslage, für den gewählten Tag | |
| technischer Fehler | „Die Vorstellungen konnten nicht geladen werden.“ | „Erneut versuchen“ |

## Fehler
Die Operation hat keine fachlichen Fehler. Eine ungültige Angabe des Tages in der Adresse zeigt den heutigen Tag. Beginnt eine Vorstellung, während die Seite offen ist, lehnt der Belegungsplan den Verkauf ab.

## Barrierefreiheit
- Die Farbe wiederholt nur, was Prozentzahl und „Ausgebucht“ sagen. Der Balken ist für Screenreader ausgeblendet.
- Der gewählte Tag wird beim Blättern angekündigt. „Heute“ ist am heutigen Tag nicht wählbar, behält aber den Fokus.
