# Experiment „Alle Stories“: Annahmen

> Branch `experiment/alle-stories`, begonnen am 2026-12-25. Dieses Experiment setzt alle noch offenen Operationen der fünf
> Kontexte ohne Rückfragen um. Wo sonst der Mensch entscheidet, steht hier die getroffene Annahme.
> Die fachlichen Annahmen in den `notes.md` der Kontexte (A1, A2, …) gelten unverändert und werden hier nicht wiederholt.
>
> **Wegwerfen:** `git checkout main && git branch -D experiment/alle-stories`. Auf `main` wurde nichts geändert.

## Vorgehen
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| V1 | „Alle noch folgenden Stories“ meint jede Operation der Driving Ports aller fünf Kontexte, die auf `main` noch nicht umgesetzt ist, auch die mit Akteur `system` | Als Datei gab es nur die zwei schon umgesetzten Stories. Die übrigen entstehen hier aus Modell und `notes.md` |
| V2 | Die Freigabe der UX-Spezifikationen durch den Menschen entfällt im Experiment. Neue Spezifikationen bleiben auf `status: entwurf` | Das Gate der Phase UX ist damit **bewusst nicht erfüllt**. Vor einer Übernahme nach `main` nachholen |
| V3 | Je Kontext eine knappe UX-Beschreibung in `ux.md`, keine Varianten und keine klickbaren Entwürfe | Umfang. Die laufende Oberfläche dient als Entwurf |
| V4 | Commits je Block zusammengehöriger Operationen statt je Operation | Die Operationen teilen Aggregat und Seite. Jeder Commit ist ein lauffähiger Stand |

## Modell
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| M1 | `KinokarteAnsicht` erhält `vorstellungId` | Modelllücke: `KinokartenZurueckgeben` richtet sich an die Vorstellung, der Kinobesucher kennt aber nur die Auftragsnummer |
| M2 | `TagesablaufplanAnzeigen` scheitert mit `TagesablaufUnbekannt`, wenn es für Saal und Tag keinen Tagesablauf gibt | Modelllücke: Das Ergebnis braucht einen Saalnamen, den es dann nicht gibt |
| M3 | `TagesablaufRepository` sucht auch nach Saal und Tag sowie nach Tag | Modelllücke: Beide Abfragen und `ZusatzvorstellungGeplant` brauchen das |
| M4 | `WochenabrechnungRepository` sucht nach dem ersten Tag | Modelllücke: INV-1 („nur einmal abgerechnet“) braucht das |

## Fachliches Verhalten
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| F1 | Eine leere Verleihvorgabe und ein leerer Saalname werden als ungültige Eingabe abgelehnt | Im Modell steht keine Regel. Leere Angaben sind für niemanden nützlich |
| F2 | Zwei Säle dürfen gleich heißen | Im Modell nicht ausgeschlossen |
| F3 | Ein eigener Titel aus Leerzeichen gilt beim Planen als nicht angegeben | Führt zu `FilmOderTitelFehlt` |
| F4 | Beginnen Vorstellungen gleichzeitig, wird nach Saalname sortiert | Im Modell steht nur „nach Beginn“ |
| F5 | Während der Zahlung bleibt die Vorstellung gesperrt, es zählt der Zeitpunkt zu Beginn des Abschlusses | Offene Frage im Kontext: So kann die Reservierung nicht während der Zahlung ablaufen. Mit einem echten, langsamen Bezahlsystem ungeeignet |
| F6 | Gibt es für den Tag im Saal keine gültige Bestuhlung, kommt die Vorstellung nicht in den Verkauf | Modell nennt `SaalUnbekannt`, aber keine Folge. Der Fehler steht nur im Log |
| F7 | Eine Rückgabe zählt genau bis 1 Stunde vor Beginn (einschließlich) | Modell sagt „bis 1 Stunde vor Beginn“ |
| F8 | Abgesetzte Vorstellungen ohne verkaufte Kinokarten erscheinen weder in der Auslastung noch in der Wochenabrechnung | Im Modell nicht festgelegt |
| F9 | Rückgaben nach der Wochenabrechnung ändern diese nicht mehr, nur die Auslastung | Offene Frage im Kontext bleibt **ungelöst** |
| F10 | Beim Scannen wird zuerst auf Sperre, dann auf falsche Vorstellung, dann auf Entwertung geprüft | Reihenfolge im Modell offen |

## Technik
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| T1 | Die neuen Controller geben Read Models direkt zurück. Kennungen und Dezimalzahlen formt ein gemeinsames Modul nach Vertrag | Weniger doppelte Klassen als mit eigenen Antwort-Typen je Schema wie bei `FilmAuswahl` |
| T2 | Externe Werbung und Presse sind simuliert, der Wochenplan wird nur protokolliert | Es gibt keine Schnittstellenbeschreibung |
| T3 | Szenarien mit `@nur-fachlich` laufen im Backend, aber nicht durch die Oberfläche | Die Oberfläche lässt den Fall gar nicht zu, oder er hat keinen menschlichen Akteur |
| T4 | Die ausführlichen Szenarien in den `notes.md` von *Programm* bleiben stehen, die Feature-Dateien enthalten eine Auswahl | Die Methodik verlangt sonst, sie zu verschieben |
| T5 | Bezahlsystem und E-Mail-Versand sind simuliert. Jede Zahlung gelingt, E-Mails werden nur (ohne Adresse) protokolliert | Es gibt keine Schnittstellenbeschreibung. Im Profil `e2e` lässt sich eine Ablehnung einstellen |
| T6 | Die Buchhaltung erhält eine CSV-Datei je Kinowoche, Verzeichnis `kino.buchhaltung.verzeichnis` | Wie der heutige Export. Das Format ist erfunden, die Frage nach einer SAP-Schnittstelle bleibt offen |
| T7 | Gleichzeitige Änderungen an einem Aggregat laufen über eine Zeilensperre nacheinander | Verhindert doppelt vergebene Plätze. Alternative: Versionsnummer mit Wiederholung |
| T8 | Events zwischen den Kontexten werden nach dem Commit im selben Prozess zugestellt, einzeln und in der Reihenfolge ihres Entstehens. Bei einem Fehler wird nicht wiederholt | Für den Betrieb bräuchte es eine Outbox, sonst kann z. B. ein Verkauf in der Abrechnung fehlen. Die Reihenfolge gilt nur innerhalb eines Prozesses, mehrere Instanzen bräuchten sie in der Outbox |
| T9 | Es gibt keine Anmeldung und keine Rollenprüfung, auch „Kasse“ ist für jeden aufrufbar | Weder Modell noch Fallstudie beschreiben eine Anmeldung. Vor echtem Betrieb nötig |
| T10 | Neue Abhängigkeit `qrcode-generator` im Frontend (MIT, ohne weitere Abhängigkeiten) | Kinokarten sollen einen QR-Code tragen. Er enthält nur die Kartennummer |
| T11 | Neue Abhängigkeit `qr` im Frontend (MIT oder Apache 2.0, ohne weitere Abhängigkeiten) | Safari erkennt QR-Codes nicht selbst. Las im Vergleich mehr schwierige Bilder als `jsqr` und war über 100-mal schneller |

## Oberfläche
| Nr. | Annahme | Grund, Alternative |
|---|---|---|
| U1 | Eine gemeinsame Navigation für das Personal, eine eigene für Kinobesucher und eine für die Kasse | Ohne Anmeldung ist die Rolle unbekannt, siehe T9 |
| U2 | Die Kasse nutzt die Kaufseite der Kinobesucher unter eigener Adresse. Die Vorstellung wählt sie seit 2026-12-25/E75 aus einer eigenen Tagesübersicht | Das Modell kennt einen Kaufprozess mit zwei Vertriebswegen |
| U3 | Bis wann reserviert ist, rechnet der Browser aus (jetzt plus 10 Minuten) | Der Vertrag liefert die Uhrzeit nicht. Bei falsch gehender Uhr stimmt die Anzeige nicht, die Regel prüft das Backend |
| U4 | Die Auftragsnummer steht nicht in der Adresse | Wer sie kennt, kann Kinokarten zurückgeben. Nach dem Neuladen der Seite muss sie eingegeben werden |
| U5 | In den neuen Dialogen stehen Fehler über dem Formular statt am Feld, geänderte Zeilen sind nicht hervorgehoben | **Weicht vom freigegebenen Muster ab** (Fehler am betroffenen Feld, Änderung hervorgehoben). Vor einer Übernahme nachholen |
| U6 | Der Einlass geht von einem Scanner aus, der wie eine Tastatur arbeitet | Braucht keine Kamera und keine weitere Technik |
| U7 | Preise werden nur in Euro eingegeben | Eine andere Währung kommt nirgends vor |

## Stand der Bestätigung durch den Menschen
| Nr. | Ergebnis | Protokoll |
|---|---|---|
| V1 | bestätigt | 2026-12-25/E69 |
| V4 | nur für den jetzigen Stand, künftig wieder ein Commit je Operation | 2026-12-25/E69 |
| V2, V3 | nachgeholt: Die Übersichten aller fünf Kontexte sind freigegeben | 2026-12-25/E71, E72, E75 bis E78, E81, E129 bis E139 |
| M1 bis M4 | bestätigt | 2026-12-25/E70 |
| F1, F3, F4, F6, F10 | bestätigt | 2026-12-25/E82 |
| F5 | vorerst bestätigt, mit einem echten Bezahlsystem neu entwerfen | 2026-12-25/E83 |
| F2 | **geändert und umgesetzt:** Der Saalname ist eindeutig | 2026-12-25/E84 |
| F7 | **geändert und umgesetzt:** Genau 1 Stunde vor Beginn ist die Rückgabe nicht mehr möglich | 2026-12-25/E85 |
| F8 | **geändert und umgesetzt:** Abgesetzte Vorstellungen ohne verkaufte Kinokarten erscheinen mit 0 in Auslastung und Wochenabrechnung | 2026-12-25/E86 |
| F9 | **geändert und umgesetzt:** Rückgaben nach der Wochenabrechnung erscheinen als Abzug in der nächsten | 2026-12-25/E87 |
| T8 | **geändert und umgesetzt:** Outbox. Jedes Event wirkt bei jedem Empfänger genau einmal und in der Reihenfolge der Commits, Fehler werden wiederholt (`decisions/0001-outbox-fuer-events.md`) | 2026-12-25/E88 |
| T9 | **geändert und umgesetzt:** Anmeldung mit festen Benutzern und Rollen, Kinobesucher kaufen ohne (`decisions/0002-anmeldung-mit-sitzung.md`) | 2026-12-25/E88, E115 |
| T1 bis T7, T10 | für den lokalen Stand bestätigt. Vor echtem Betrieb: T2, T5, T6 | 2026-12-25/E89 |
| U3 | **geändert und umgesetzt:** Bis wann reserviert ist, kommt vom Backend | 2026-12-25/E90, E103 |
| U4 | **geändert und umgesetzt:** Der Browser merkt sich die Auftragsnummer bis zum Schließen des Tabs, nicht an der Kasse | 2026-12-25/E90, E104, E105 |
| U5 | **geändert und umgesetzt:** Fehler stehen am Feld, geänderte Zeilen sind hervorgehoben | 2026-12-25/E90, E106, E107 |
| U6 | **geändert und umgesetzt:** Einlass auch mit der Handykamera, Scanner und Eingabe von Hand bleiben | 2026-12-25/E90, E122 |
| U1 | **überholt durch T9:** Das Personal sieht nur die Seiten der eigenen Rollen | 2026-12-25/E115 |
| U2, U7 | bestätigt | 2026-12-25/E89 |
| T11 | bestätigt mit der Freigabe des Entwurfs, Wahl der Bibliothek durch Claude | 2026-12-25/E122, E123 |
