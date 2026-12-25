# Kartenverkauf: Notizen

Status: **Discover abgeschlossen (Gerüst)**. Szenarien und API-Vertrag entstehen mit `/design-context Kartenverkauf`.
Hervorgegangen aus dem früheren Kontext *Reservierung*.

## Bestätigt
- Es gibt **einen** Kaufprozess: Plätze wählen, reservieren, bezahlen, Kinokarten erhalten. Die Kasse nutzt dieselben Funktionen wie Kinobesucher zu Hause.
- Eine Reservierung hält Plätze nur technisch, bis der Kauf abgeschlossen ist.
- Kinokarten tragen einen QR-Code oder Ähnliches. Sie werden zu Hause ausgedruckt oder auf dem Handy gezeigt und nicht abgeholt.
- Verkauft wird für Filmvorstellungen und Konzerte.
- Kinokarten werden nach dem Kauf angezeigt und zusätzlich per E-Mail verschickt.
- Gekaufte Kinokarten können zurückgegeben werden. Wird eine Vorstellung abgesetzt, gibt es das Geld zurück.
- Die Rückgabefrist endet 1 Stunde vor Beginn. Genau 1 Stunde vorher ist es schon zu spät (INV-10, 2026-12-25/E85).
- Es gibt keine Ermäßigungen.
- Die Kasse wählt die Vorstellung aus einer Tagesübersicht mit Auslastung. Vergangene Tage sind sichtbar, verkauft wird dort nichts mehr. Es zählen nur verkaufte Plätze, keine Reservierungen.
- Kinobesucher sehen im Wochenplan die Auslastung kommender Vorstellungen, aber nur die Prozentzahl (2026-12-25/E153).
- Der Kartenpreis kommt aus *Programm*. *Kartenverkauf* legt keine Preise fest.

## Bewusste Abweichung von der Fallstudie
Es entfallen Vorbestellung ohne Bezahlung (vor Ort, telefonisch, online), Reservierungsnummer, Abholfrist, der Schalter für Vorbestellungen und der Abholautomat (Szenarien 2a, 2b, 3 und Teile von 8).

## Annahmen (zu bestätigen)
- A1: Eine Reservierung gilt 10 Minuten (INV-5).
- A2: Höchstens 10 Plätze pro Kauf, auch an der Kasse (aus dem ersten Entwurf, INV-3).
- A3: Verkauft wird bis zum Beginn der Vorstellung (INV-4).
- A4: Die Kasse unterscheidet sich nur in zwei Punkten: Sie darf bar kassieren (INV-7) und druckt Kinokarten bei Bedarf aus.
- A5: Kartennummer und Auftragsnummer sind nicht erratbar, denn wer sie kennt, kommt an die Kinokarte.
- A6: Online ist die E-Mail-Adresse Pflicht, an der Kasse freiwillig (INV-8).
- A7: Auch einzelne Kinokarten eines Kaufs können zurückgegeben werden, mit voller Erstattung. Der Einlass beginnt erst nach Ablauf der Rückgabefrist, sonst könnte jemand nach dem Einlass noch zurückgeben. Bestätigt, *Saalbetrieb* prüft das mit INV-4 der Kinokarte (2026-12-25/E146).
- A8: Beim Absetzen werden unbare Käufe automatisch erstattet, bare an der Kasse (INV-7).
- A9: Die E-Mail-Adresse bleibt in *Kartenverkauf* und steht in keinem veröffentlichten Event.

## Offene Fragen
- Was geschieht, wenn die Zahlung gelingt, die Reservierung aber inzwischen abgelaufen ist?
- Wie lange bleibt die E-Mail-Adresse nach der Vorstellung gespeichert?
