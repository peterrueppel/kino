---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Kartenverkauf

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinobesucher | Plätze wählen, bezahlen, Kinokarten erhalten und bei Bedarf zurückgeben | Oft auf dem Handy, gelegentlich |
| Kassenmitarbeiter | dasselbe für Kinobesucher vor Ort, auch bar | Desktop, häufig, Zeitdruck vor Beginn |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Kasse: Vorstellung wählen | Vorstellungen eines Tages mit ihrer Auslastung, Weg zum Verkauf | `VorstellungenZumVerkaufAnzeigen` | Hauptnavigation, Einstieg der Kasse |
| Kinokarten kaufen | Ein Ablauf vom Belegungsplan bis zu den Kinokarten | `BelegungsplanAnzeigen`, `PlaetzeVorschlagen`, `SitzplaetzeReservieren`, `KaufAbschliessen`, `KaufAbbrechen`, `KinokartenAnzeigen` | Verweis im Wochenplan, an der Kasse „Verkaufen“ in der Übersicht |
| Meine Kinokarten | Kinokarten wiederfinden und zurückgeben | `KinokartenAnzeigen`, `KinokartenZurueckgeben` | Navigation für Kinobesucher |

Die Kasse nutzt die beiden letzten Seiten unter eigener Adresse. Dort gibt es zusätzlich die Zahlungsart, und die E-Mail-Adresse ist freiwillig. Die zweite Seite heißt „Kinokarten zurücknehmen“.

## Operationen
| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `VorstellungenZumVerkaufAnzeigen` | Öffnen der Kasse | siehe `vorstellungen-zum-verkauf-anzeigen.md` | |
| `BelegungsplanAnzeigen` | Öffnen der Seite | Leinwand oben, je Reihe eine Zeile, je Platz ein Knopf „Reihe 2, Platz 1, frei“. Zustände unterscheiden sich auch ohne Farbe | |
| `PlaetzeVorschlagen` | „Plätze vorschlagen“ mit Anzahl | Vorschlag ersetzt die Auswahl, rückt ins Bild und lässt sich ändern. Solange er lädt, sind Platzwahl und „Weiter zum Bezahlen“ gesperrt | „Es gibt keine 6 freien Plätze nebeneinander.“ Scheitert der Vorschlag technisch, bleibt die Auswahl und eine Meldung steht darüber |
| `SitzplaetzeReservieren` | „Weiter zum Bezahlen“ | höchstens 10 Plätze wählbar. Neben dem Knopf stehen die Plätze mit Namen und Preis, „2 ausgewählt: Reihe 10, Platz 1 und 2, 22,00 €“ | Gesamtpreis und Uhrzeit, bis zu der reserviert ist (`ReservierungAnsicht.gueltigBis`) |
| `KaufAbschliessen` | „Jetzt bezahlen“, an der Kasse „Kauf abschließen“ | online mit E-Mail-Adresse und unbar | Auftragsnummer, Gesamtpreis und Kinokarten mit QR-Code. An der Kasse führt „Nächster Verkauf“ zur Übersicht desselben Tages |
| `KaufAbbrechen` | „Kauf abbrechen“ | ohne Rückfrage | Belegungsplan, Plätze wieder frei |
| `KinokartenAnzeigen` | nach dem Kauf oder mit der Auftragsnummer. Online merkt sich der Browser die letzte Auftragsnummer bis zum Schließen des Tabs, „Meine Kinokarten“ zeigt die Kinokarten dann sofort. An der Kasse nicht, dort wechselt die Kundschaft | je Kinokarte Titel, Beginn, Platz, QR-Code, Kartennummer, „Drucken“ | |
| `KinokartenZurueckgeben` | „Zurückgeben“ an der Kinokarte oder „Alle zurückgeben“. Online steht ab 1 Stunde vor Beginn „Rückgabe nicht mehr möglich“ statt der Knöpfe, nach der Uhr des Browsers. An der Kasse bleiben sie, weil bar bezahlte Kinokarten abgesetzter Vorstellungen dort ohne Frist erstattet werden | Rückfrage nennt die Plätze | „Die Kinokarte ist zurückgegeben.“ |

## Zustände
| Zustand | Text |
|---|---|
| Belegungsplan lädt | Belegungsplan wird geladen … |
| Belegungsplan nicht geladen | Der Belegungsplan konnte nicht geladen werden. (mit „Erneut versuchen“) |
| Vorstellung unbekannt | Diese Vorstellung gibt es nicht. |
| nicht mehr im Verkauf | Für diese Vorstellung werden keine Kinokarten mehr verkauft. |
| Kinokarten laden | Kinokarten werden geladen … |
| Kinokarten nicht geladen | Die Kinokarten konnten nicht geladen werden. (mit „Erneut versuchen“) |
| Auftragsnummer fehlt | Gib die Auftragsnummer ein. (am Feld) |

## Barrierefreiheit
Beim Wechsel zum Bezahlen, zu den fertigen Kinokarten und zurück zur Platzwahl geht der Fokus auf die neue Überschrift oder die Bestätigung.

## Fehler
Alle Texte stehen in `umsetzung/frontend/src/app/kartenverkauf/ui/fehlertexte.ts`.
- `SitzplatzBereitsVergeben`, `ReservierungAbgelaufen` und `VorstellungNichtBuchbar` führen zurück zum neu geladenen Belegungsplan.
- Nach `ZahlungAbgelehnt` bleiben Reservierung und Eingaben stehen.
- Eine fehlende oder ungültige E-Mail-Adresse steht am Feld, das den Fokus erhält. Alles andere steht über dem Formular.
- Fehler bei der Rückgabe stehen in der Rückfrage.

## Entscheidungen
| Datum | Entscheidung | Verworfene Alternativen | Grund |
|---|---|---|---|
| 2026-12-25 | Die Kasse zeigt einen Tag, zuerst heute, und blättert tageweise, auch zurück | ganze Kinowoche, kein Blättern in die Vergangenheit | vom Menschen vorgegeben |
| 2026-12-25 | Auslastung als Balken mit Prozentzahl in vier festen Farben | fließender Farbübergang | Vorschlag Claude, vom Menschen gewählt. Die Grenzen bei 75 % und „ausgebucht“ sind deutlich zu sehen |
| 2026-12-25 | Die Kasse zeigt dieselbe Tabelle wie der Wochenplan, auf schmalen Bildschirmen also Blöcke | eigene Tabelle, seitlich verschieben | gemeinsame Tabelle vom Menschen vorgegeben, auf dem Desktop bleibt alles gleich |
| 2026-12-25 | Online verschwindet „Zurückgeben“ nach der Frist, an der Kasse nicht | überall anbieten und ablehnen | Vorschlag Claude: Die Ablehnung kam erst nach der Bestätigung |
| 2026-12-25 | Der Platzvorschlag rückt ins Bild, die Plätze stehen mit Namen neben dem Knopf | Plätze verkleinern | Vorschlag Claude: Auf dem Handy ist nur ein Teil der Reihe zu sehen, kleinere Plätze wären kaum zu treffen |

## Offen
- Eine laufende Reservierung wird beim Verlassen der Seite nicht aufgehoben, sie läuft nach 10 Minuten ab.
- Die Auftragsnummer ist lang und nicht zum Abtippen gedacht.
