---
status: freigegeben
freigegeben: 2026-12-25
---

# KinokarteEntwerten

- **Akteur und Ziel:** Der Einlasser prüft Kinokarten schnell und sicher, mit der Kamera eines Handys oder mit einem Scanner.
- **Seite:** Einlass
- **Auslöser:** Einstieg des Einlassers nach der Anmeldung

## Ablauf
1. Vorstellung wählen. Angeboten werden nur Vorstellungen, für die gerade Einlass ist: von 1 Stunde vor Beginn der Vorstellung bis 30 Minuten nach Beginn des Films. Ist es genau eine, ist sie schon gewählt. Die Auswahl rückt mit der Uhrzeit weiter.
2. „Mit Kamera scannen“ öffnet die Kamera auf der Rückseite. Beim ersten Mal fragt der Browser um Erlaubnis.
3. Den QR-Code in den Rahmen halten, er wird ohne Knopfdruck erkannt.
4. „Zutritt“ steht grün unter dem laufenden Kamerabild und verschwindet nach 2,5 Sekunden oder mit der nächsten Kinokarte. „Kein Zutritt“ füllt das Bild rot mit dem Grund, bis „Weiter scannen“ gedrückt wird. Solange wird nichts gescannt.
5. „Beenden“ schaltet die Kamera aus und führt zurück zur Wahl der Vorstellung.

Ohne Kamera geht es wie bisher: Ein Scanner oder die Hand füllt das Feld „Kartennummer“. Nach jedem Scan ist es leer und hat den Fokus. „Zutritt“ steht grün darunter, mit denselben Tönen wie mit der Kamera.

## Angaben und Eingaben
| Element | Quelle im Modell | Beschriftung | Darstellung, Vorbelegung, Hilfe |
|---|---|---|---|
| Vorstellung | `EinlassAnzeigen` | Vorstellung | „20:00 Avengers: Doomsday, Saal 1“. Beim Scannen steht die Vorstellung über dem Kamerabild. Die gewählte bleibt stehen, auch wenn ihr Einlass inzwischen zu Ende ist |
| Kartennummer | `kartennummer` | Kartennummer | aus dem QR-Code oder dem Feld, steht klein beim Ergebnis |
| Ton | keine, Einstellung der Seite | Ton an / Ton aus | an, gilt für Kamera und Scanner. Zutritt: ein hoher Ton, kein Zutritt: zwei tiefe. Handys, die es können, vibrieren dazu |
| Licht | keine, Einstellung der Seite | Licht an / Licht aus | nur, wenn das Gerät es anbietet |

- Bleibt dieselbe Kinokarte nach dem Ergebnis im Bild, wird sie nicht noch einmal geprüft. Erst wenn sie 3 Sekunden nicht zu sehen war, zählt sie wieder. Sonst stünde nach „Zutritt“ sofort „schon gescannt“.
- Solange die Kamera läuft, bleibt der Bildschirm an, wenn das Gerät es erlaubt.
- Das Kamerabild bleibt auf dem Gerät, übertragen wird nur die Kartennummer.

## Zustände
| Zustand | Was der Akteur sieht | Was er tun kann |
|---|---|---|
| Ausgangslage | Wahl der Vorstellung, „Mit Kamera scannen“, Feld „Kartennummer“ | wählen, scannen |
| Kamera bereit | Kamerabild mit Rahmen, „QR-Code der Kinokarte in den Rahmen halten“ | scannen, beenden |
| Vorstellungen laden | „Vorstellungen werden geladen …“ | warten |
| Vorstellungen nicht geladen | „Die Vorstellungen konnten nicht geladen werden.“ | „Erneut versuchen“, mit der schon gewählten weiter scannen |
| Prüfung lädt | „Wird geprüft …“ | warten, mit dem Scanner schon weiter scannen |
| leer | „Gerade ist kein Einlass. Der nächste beginnt um 19:00 Uhr für Avengers: Doomsday, Saal 1.“ An einem anderen Tag steht der Tag dabei. Bis morgen keiner: „Gerade ist kein Einlass, auch heute und morgen beginnt keiner mehr.“ | warten, die Vorstellung erscheint von selbst |
| Erfolg | „Zutritt“, grün | nächste Kinokarte scannen |
| technischer Fehler | „Nicht geprüft“, „Die Kinokarte konnte nicht geprüft werden. Scanne sie noch einmal.“ | „Weiter scannen“ |

## Fehler
| Fehler | Text | Ort der Anzeige | Ausweg für den Akteur |
|---|---|---|---|
| `KinokarteUnbekannt` | Kein Zutritt: Diese Kinokarte gibt es nicht. | im Kamerabild oder unter dem Feld | weiter scannen |
| `KinokarteGesperrt` | Kein Zutritt: Diese Kinokarte wurde zurückgegeben. | ebenso | weiter scannen |
| `KinokarteBereitsEntwertet` | Kein Zutritt: Diese Kinokarte wurde schon gescannt. | ebenso | weiter scannen |
| `FalscheVorstellung` | Kein Zutritt: Diese Kinokarte gilt für eine andere Vorstellung. | ebenso | weiter scannen, bei falscher Wahl „Beenden“ |
| `KeinEinlass` | Kein Zutritt: Für diese Vorstellung ist gerade kein Einlass. | ebenso | andere Vorstellung wählen |
| Vorstellung fehlt | Wähle zuerst die Vorstellung. | über „Mit Kamera scannen“ | wählen, danach die Kinokarte neu scannen. Mit dem Scanner ertönt „kein Zutritt“ |
| Kartennummer fehlt | Gib die Kartennummer ein. | am Feld, es erhält den Fokus | eingeben |
| Kamera nicht erlaubt | Der Browser darf die Kamera nicht benutzen. Erlaube sie in den Einstellungen des Browsers für diese Seite oder gib die Kartennummer ein. | ebenso | erlauben oder eingeben |
| Verbindung ohne HTTPS | Die Kamera geht nur über eine sichere Verbindung (HTTPS). Gib die Kartennummer ein oder nutze einen Scanner. | ebenso | eingeben |
| keine Kamera | Dieses Gerät hat keine Kamera. Gib die Kartennummer ein oder nutze einen Scanner. | ebenso | eingeben |
| Kamera startet nicht | Die Kamera lässt sich nicht starten. Schließe andere Apps, die sie benutzen, und versuche es noch einmal. | ebenso | erneut versuchen |

## Barrierefreiheit
- Das Ergebnis steht immer als Wort da, Farbe und Ton wiederholen es nur. Es wird für Screenreader angekündigt.
- „Weiter scannen“ erhält den Fokus und reicht mit einem Daumen. Alle Ziele sind mindestens 44 × 44 Pixel.

## Offen
- Die Kartennummer ist lang und kaum abzutippen. Lässt sich ein QR-Code nicht lesen, hilft bisher nur die Kasse mit der Auftragsnummer.
- Bricht das Netz während der Prüfung ab, kann die Kinokarte schon entwertet sein. Der zweite Scan meldet dann „schon gescannt“.
- Browser geben die Kamera nur über HTTPS frei, außer unter `localhost`.
