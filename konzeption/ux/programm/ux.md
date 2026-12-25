---
status: freigegeben
freigegeben: 2026-12-25
---

# UX Programm

## Akteure und Ziele
| Akteur | Ziel | Nutzungssituation (Gerät, Häufigkeit, Zeitdruck) |
|---|---|---|
| Kinomanager | Filme vorab pflegen, den Wochenplan einer Kinowoche erstellen, freigeben und bei Bedarf ändern | Desktop und Tablet. Filme werden vorab gepflegt, vor der Planung. Häufigkeit und Zeitdruck nicht erhoben |
| Kinobesucher | Sehen, was in dieser und der kommenden Kinowoche läuft | Auch auf dem Handy, gelegentlich |

## Seiten
| Seite | Zweck | Operationen | Erreichbar über |
|---|---|---|---|
| Filme | Alle Filme sehen und pflegen | `FilmeZurPlanungAnzeigen`, `FilmAnlegen`, `FilmKorrigieren`, `VerleihvorgabeErfassen`, `WerbungZuordnen`, `FilmplakatZuordnen` | Hauptnavigation |
| Wochenplanung | Wochenplan einer Kinowoche erstellen und ändern | `WochenplanungAnzeigen`, `WochenplanAnlegen`, `VorstellungPlanen`, `VorstellungEntfernen`, `WochenplanFreigeben`, `VorstellungAbsetzen`, `ZusatzvorstellungPlanen`, `SaeleZurPlanungAnzeigen`, `FilmeZurPlanungAnzeigen` | Hauptnavigation, Einstieg des Kinomanagers |
| Wochenplan | Öffentlicher, freigegebener Wochenplan, je Vorstellung ein Verweis zum Kauf | `WochenplanAnzeigen` | Eigener Einstieg für Kinobesucher |

## Navigation
- Die Hauptnavigation richtet sich nach den Rollen (`konzeption/ux/anmeldung/ux.md`), der Kinomanager findet dort **Wochenplanung** und **Filme**. Einstieg ist die Wochenplanung der aktuellen Kinowoche.
- Die Kinowoche wird in der Wochenplanung vor- und zurückgeblättert. Gibt es noch keinen Wochenplan, bietet die leere Seite „Wochenplan anlegen“ an.
- Beim Blättern verschwindet der bisherige Wochenplan sofort, offene Dialoge schließen sich. Eine noch laufende Änderung wird zu Ende geführt, ihr Ergebnis steht in ihrer Kinowoche.
- Fehlt beim Planen ein Film, führt ein Verweis zur Seite Filme.
- Kinobesucher sehen den Wochenplan und „Meine Kinokarten“ und blättern zwischen Kinowochen. Von dort führt kein Weg in die Planung.

## Operationen ohne eigene Spezifikation
Knapp beschrieben, die laufende Oberfläche dient als Entwurf (`konzeption/docs/experiment-annahmen.md`, V3). Der Dialog „Bearbeiten“ hat je Abschnitt einen eigenen Knopf zum Speichern. Er bleibt danach offen und bestätigt im Abschnitt, Eingaben in den anderen Abschnitten bleiben stehen. „Schließen“ beendet ihn.

| Operation | Auslöser | Ablauf | Ergebnis |
|---|---|---|---|
| `FilmKorrigieren` | „Bearbeiten“ in der Zeile des Films, Abschnitt mit den Angaben | Titel, Laufzeit und Altersfreigabe sind vorbelegt. Hinweis, dass geplante Vorstellungen unverändert bleiben | „Die Angaben sind gespeichert.“ |
| `VerleihvorgabeErfassen` | derselbe Dialog, Abschnitt „Verleihvorgabe ergänzen“ | Freitext | „Die Verleihvorgabe ist ergänzt.“ |
| `WerbungZuordnen` | derselbe Dialog, Abschnitt „Werbung“ | Werbespots mit Minuten und Sekunden hinzufügen, ändern, entfernen, zusammen speichern | „Die Werbung ist gespeichert.“ |
| `FilmplakatZuordnen` | derselbe Dialog, Abschnitt „Filmplakat“ | Adresse des Bildes, leer entfernt es. Hinweis, dass geplante Vorstellungen unverändert bleiben. In der Liste steht das Filmplakat klein vor dem Titel | „Das Filmplakat ist gespeichert.“ |
| `WochenplanungAnzeigen` | Seite Wochenplanung | Je Tag eine Tabelle, abgesetzte Vorstellungen durchgestrichen mit Grund, Zustand „Entwurf“ oder „Freigegeben“. Sind Zusatzvorstellungen möglich, steht darüber „Noch 1 Zusatzvorstellung als Ersatz nach einem Saalumbau möglich.“ | |
| `WochenplanAnlegen` | „Wochenplan anlegen“, wenn es keinen gibt | ohne Eingaben, für die angezeigte Kinowoche | „Der Wochenplan ist angelegt.“ |
| `VorstellungPlanen` | „Vorstellung planen“ im Entwurf | Dialog. Eigener Titel und Dauer erscheinen nur ohne Film, der Kartenpreis nur bei öffentlichen Veranstaltungen | „Die Vorstellung ist geplant.“ |
| `SaeleZurPlanungAnzeigen` | Wahl des Tages im selben Dialog | Auswahl zeigt „Saal 1 (200 Plätze)“ | |
| `VorstellungEntfernen` | „Entfernen“ in der Zeile, nur im Entwurf | sofort, ohne Rückfrage | „Die Vorstellung ist entfernt.“ |
| `WochenplanFreigeben` | „Wochenplan freigeben“ | Rückfrage | „Der Wochenplan ist freigegeben.“ |
| `VorstellungAbsetzen` | „Absetzen“ in der Zeile, nur nach der Freigabe und vor dem Beginn. Danach steht dort „Hat begonnen“, die Zeile ist blasser | Rückfrage nennt Vorstellung und Folgen | „Die Vorstellung ist abgesetzt.“ |
| `ZusatzvorstellungPlanen` | „Zusatzvorstellung planen“, nur solange Ersatz offen ist | derselbe Dialog wie beim Planen. Lassen sich Filme oder Säle nicht laden, steht das im Dialog mit „Erneut versuchen“ | „Die Zusatzvorstellung ist geplant.“ |
| `WochenplanAnzeigen` | Seite Wochenplan | Je Tag eine Tabelle, „Kaufen“ in der Zeile, bei 100 % Auslastung stattdessen „Ausgebucht“. Die Auslastung steht als Balken mit Prozentzahl daneben wie an der Kasse, sie kommt aus `VorstellungsauslastungAnzeigen` in *Kartenverkauf*. Eine Vorstellung verschwindet mit ihrem Beginn, auch bei offener Seite, ebenso Tage und Filmplakate ohne kommende Vorstellung. Vor die laufende Kinowoche lässt sich nicht blättern, eine ältere Adresse zeigt die laufende. Auf dem Handy je Vorstellung ein Block statt einer Tabellenzeile: oben Titel und Uhrzeit, darunter „Kaufen“, Auslastung, Saal, Altersfreigabe und Kartenpreis. Darüber die Filmplakate, jeder Film einmal, mit Titel und Altersfreigabe. Fehlt das Bild oder lädt es nicht, steht dort eine Fläche mit dem Titel. Die Kasse hat eine eigene Übersicht in *Kartenverkauf*, beide zeigen dieselbe Tabelle | |

Ob eine Vorstellung begonnen hat, zeigt die Seite nach der Uhr des Browsers. Die Regeln prüft das Backend.

### Zustände von Wochenplan und Wochenplanung
| Zustand | Wochenplan | Wochenplanung |
|---|---|---|
| lädt | Wochenplan wird geladen … | ebenso |
| kein Wochenplan | Für diese Kinowoche gibt es noch keinen Wochenplan. | ebenso, mit „Wochenplan anlegen“ |
| leer | In dieser Kinowoche gibt es keine öffentlichen Vorstellungen. In der laufenden: In dieser Kinowoche gibt es keine Vorstellungen mehr. | Noch keine Vorstellungen geplant. |
| Laden gescheitert | Der Wochenplan konnte nicht geladen werden. (mit „Erneut versuchen“) | ebenso |
| Auslastung nicht geladen | Die Spalte Auslastung fehlt ohne Meldung, alles andere geht wie sonst | |
| Freigeben, Absetzen, Entfernen oder Anlegen technisch gescheitert | | Das hat nicht geklappt. Versuche es noch einmal. |

Die Texte zu allen fachlichen Fehlern stehen in `umsetzung/frontend/src/app/programm/ui/fehlertexte.ts`. Sie erscheinen am betroffenen Feld, sonst über dem Formular oder in der Rückfrage. Fehlen mehrere Angaben, steht an jedem Feld ein eigener Text, das erste fehlerhafte Feld erhält den Fokus.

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
| 2026-12-25 | Der Dialog „Bearbeiten“ bleibt nach dem Speichern offen | schließt nach jedem Speichern | Vorschlag Claude: Eingaben in anderen Abschnitten gingen sonst verloren |
| 2026-12-25 | Der Wochenplan zeigt auf dem Handy Blöcke statt einer Tabelle | Tabelle seitlich verschieben | Vorschlag Claude: Titel brachen mitten im Wort um, der Kartenpreis war nicht zu sehen |
| 2026-12-25 | Nach dem Beginn „Hat begonnen“ statt „Kaufen“ und „Absetzen“ | Knöpfe stehen lassen | Vorschlag Claude: wie an der Kasse, beides führt sonst nur zu einer Ablehnung |
| 2026-12-25 | Im Wochenplan fehlen begonnene Vorstellungen ganz, die Auslastung ist zu sehen (ersetzt „Hat begonnen“ im Wochenplan) | begonnene blasser stehen lassen | vom Menschen nach der Probe auf dem Handy vorgegeben |
| 2026-12-25 | Wochenplan und Kasse zeigen dieselbe Tabelle | je Seite eine eigene | vom Menschen vorgegeben |
