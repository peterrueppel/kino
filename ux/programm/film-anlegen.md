---
status: freigegeben
freigegeben: 2026-12-24
---

# FilmAnlegen

- **Akteur und Ziel:** Der Kinomanager erfasst einen Film, damit er ihn später in Wochenplänen verwenden kann.
- **Seite:** Filme
- **Auslöser:** Knopf „Neuer Film“ auf der Seite Filme

## Ablauf
1. Der Kinomanager wählt „Neuer Film“. Ein Dialog öffnet sich, der Fokus steht auf „Titel“.
2. Er oder sie gibt Titel und Laufzeit ein und wählt die Altersfreigabe.
3. „Film anlegen“ oder die Eingabetaste sendet ab.
4. Der Dialog schließt sich, eine Meldung bestätigt das Anlegen.

„Abbrechen“ oder die Escape-Taste schließt den Dialog und verwirft die Eingaben. Beim nächsten Öffnen ist er leer.

## Angaben und Eingaben
| Element | Quelle im Modell | Beschriftung | Darstellung, Vorbelegung, Hilfe |
|---|---|---|---|
| Titel | `FilmAnlegen.titel` | Titel | Einzeiliges Textfeld, leer |
| Laufzeit | `FilmAnlegen.laufzeit` | Laufzeit in Minuten | Ganze Zahl, leer. Hilfe „Höchstens 360 Minuten“, bei gültiger Eingabe „entspricht 2 Std. 34 Min.“ |
| Altersfreigabe | `FilmAnlegen.altersfreigabe` | Altersfreigabe | Fünf Auswahlfelder FSK 0, 6, 12, 16, 18, keines vorbelegt |
| Bestätigung | `FilmAngelegt.titel` | | „Film „<Titel>“ wurde angelegt.“ |

Gleiche Titel sind erlaubt (Neuverfilmungen), es gibt keine Warnung.

## Zustände
| Zustand | Was der Akteur sieht | Was er tun kann |
|---|---|---|
| Ausgangslage | Seite Filme mit Knopf „Neuer Film“ | Dialog öffnen |
| lädt | „Wird angelegt …“ auf dem gesperrten Knopf | warten |
| leer | Trifft auf den Dialog nicht zu. Die leere Filmliste gehört zu `FilmeZurPlanungAnzeigen` | |
| Erfolg | Dialog geschlossen, Meldung auf der Seite, neuer Film in der Liste hervorgehoben | nächsten Film anlegen |
| technischer Fehler | „Der Film konnte nicht angelegt werden. Deine Eingaben bleiben erhalten.“ im Dialog | „Erneut versuchen“ oder abbrechen |

Die Filmliste selbst, ihr Laden, ihr leerer Zustand und ihr Ladefehler gehören zum Slice `FilmeZurPlanungAnzeigen`. Der Entwurf zeigt sie nur als Umgebung. Solange es sie nicht gibt, besteht der Erfolg aus der Meldung.

## Fehler
| Fehler | Text | Ort der Anzeige | Ausweg für den Akteur |
|---|---|---|---|
| `FilmtitelFehlt` | Der Titel fehlt. Gib den Titel des Films ein. | am Feld Titel | Titel eingeben und erneut absenden |
| `UngueltigeLaufzeit` | Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen. | am Feld Laufzeit | Laufzeit berichtigen |
| Laufzeit leer oder keine ganze Zahl | Gib die Laufzeit in ganzen Minuten ein. | am Feld Laufzeit | Zahl eingeben |
| keine Altersfreigabe gewählt | Wähle eine Altersfreigabe. | an der Auswahl | eine wählen |

„Nicht gefunden“ ist nicht möglich, weil die Operation nichts Vorhandenes anspricht.

## Barrierefreiheit
- Der Dialog hält den Fokus. Beim Schließen geht der Fokus zurück auf „Neuer Film“.
- Nach einem Fehler steht der Fokus auf dem ersten betroffenen Feld, der Fehlertext ist mit dem Feld verknüpft.
- Die Bestätigung wird für Screenreader angekündigt.
