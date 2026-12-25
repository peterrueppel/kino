---
status: freigegeben
freigegeben: 2026-12-25
---

# FilmeZurPlanungAnzeigen

- **Akteur und Ziel:** Der Kinomanager sieht alle Filme und weiß, was bei der Planung zu beachten ist und wie lange ein Film den Saal belegt.
- **Seite:** Filme
- **Auslöser:** Öffnen der Seite Filme. Nach dem Anlegen eines Films wird die Liste neu geladen.

## Ablauf
1. Der Kinomanager öffnet die Seite Filme. Alle Filme stehen nach Titel sortiert in einer Liste, Wort für Wort („Der Pate“ vor „Derby“).
2. Zu Filmen mit Verleihvorgaben oder Werbung klappt er oder sie die Einzelheiten unter der Zeile auf und wieder zu. Mehrere Filme können gleichzeitig aufgeklappt sein.

Üblich sind 10 bis 30 Filme. Suche, Filter und Seitenwechsel gibt es deshalb nicht.

## Angaben und Eingaben
| Element | Quelle im Modell | Beschriftung | Darstellung, Vorbelegung, Hilfe |
|---|---|---|---|
| Titel | `FilmAuswahl.titel` | Titel | Zeilenüberschrift |
| Filmplakat | `FilmAuswahl.filmplakat` | | klein vor dem Titel, für Screenreader nicht angesagt. Fehlt es oder lädt es nicht, steht dort eine leere Fläche |
| Laufzeit | `FilmAuswahl.laufzeit` | Laufzeit | „154 Min.“ |
| Altersfreigabe | `FilmAuswahl.altersfreigabe` | Altersfreigabe | „FSK 16“ |
| Dauer als Filmvorstellung | `FilmAuswahl.dauerAlsFilmvorstellung` | Dauer als Filmvorstellung | „180 Min.“, mit Sekunden „117 Min. 15 Sek.“. Hinweis unter der Liste: „Dauer als Filmvorstellung: Werbung, Eisverkauf und Laufzeit zusammen.“ |
| Anzahl | `FilmAuswahl.verleihvorgaben`, `FilmAuswahl.werbung` | Verleihvorgaben und Werbung | Knopf zum Aufklappen, „2 Verleihvorgaben, 1 Werbespot“. Was es nicht gibt, entfällt. Gibt es beides nicht, steht dort „keine“ ohne Knopf |
| Bearbeiten | | Bearbeiten | Letzte Spalte, Knopf „Bearbeiten“ je Film, öffnet den Dialog zum Film (siehe `ux.md`) |
| Verleihvorgaben | `FilmAuswahl.verleihvorgaben` | Verleihvorgaben | aufgeklappt, als Aufzählung |
| Werbung | `FilmAuswahl.werbung` | Werbung | aufgeklappt, je Werbespot Titel und Dauer, „Limonade, 45 Sek.“ |

Die Operation hat keine Eingaben. Filme mit gleichem Titel stehen beide in der Liste.

## Zustände
| Zustand | Was der Akteur sieht | Was er tun kann |
|---|---|---|
| Ausgangslage | entspricht „lädt“, weil das Öffnen der Seite sofort lädt | |
| lädt | „Filme werden geladen …“. Beim erneuten Laden nach dem Anlegen steht der Text über der bisherigen Liste, die stehen bleibt. War sie leer, entfällt der Text des leeren Zustands | warten, neuen Film anlegen |
| leer | „Noch keine Filme angelegt. Mit „Neuer Film“ legst du den ersten an.“ | Film anlegen |
| Erfolg | Liste, alle Einzelheiten zugeklappt, auch nach dem erneuten Laden. Ein gerade angelegter Film ist hervorgehoben | Einzelheiten aufklappen, Film anlegen |
| technischer Fehler | „Die Filme konnten nicht geladen werden.“ anstelle der Liste. Eine Bestätigung des Anlegens bleibt stehen | „Erneut versuchen“ |

## Fehler
Fachliche Fehler, ungültige Eingaben und „nicht gefunden“ gibt es nicht. Der technische Fehler steht unter „Zustände“.

## Barrierefreiheit
- Die Liste ist eine Tabelle mit Spalten- und Zeilenüberschriften.
- Der Knopf zum Aufklappen nennt auch den Titel des Films und meldet, ob er auf- oder zugeklappt ist. Der Fokus bleibt auf ihm.
- „Lädt“ und der technische Fehler werden für Screenreader angekündigt.
- „Erneut versuchen“ verschwindet beim Laden, der Fokus geht dann auf die Überschrift „Filme“.
- Die Hervorhebung ist nicht der einzige Hinweis auf den neuen Film, die Bestätigung nennt seinen Titel.
