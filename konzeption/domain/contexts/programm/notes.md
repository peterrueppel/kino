# Programm: Notizen

Status: **Design ausgearbeitet**, offene Fragen siehe unten. API-Vertrag: `umsetzung/contracts/openapi/programm.yaml`.

## Bestätigt
- Vorstellungen werden erst mit der Freigabe des ganzen Wochenplans buchbar.
- Öffentlich verkauft werden nur Filmvorstellungen und Konzerte.
- Kartenpreise werden in der Programmplanung festgelegt, nicht im Kartenverkauf. Ermäßigungen gibt es keine.
- Alle Plätze einer Vorstellung kosten gleich viel. Preise je Reihe gibt es nicht.
- An einem freigegebenen Wochenplan ist nur noch Absetzen möglich, und zwar bis zum Beginn der Vorstellung. Einzige Ausnahme sind Zusatzvorstellungen nach einem Saalumbau, höchstens eine je deswegen abgesetzter Vorstellung.
- Der Eisverkauf dauert fest 10 Minuten, liegt zwischen Werbung und Film und verlängert jede Filmvorstellung.
- Geschlossene Veranstaltungen mit Film laufen ohne Werbung und ohne Eisverkauf.
- Die Kinowoche beginnt am Donnerstag.
- Wird ein Saal umgebaut, werden betroffene freigegebene Vorstellungen automatisch abgesetzt.
- Filme lassen sich korrigieren: Titel, Laufzeit und Altersfreigabe.
- Filme werden nach Titel Wort für Wort sortiert, nach deutschen Regeln: „Der Pate“ steht vor „Derby“.

## Annahmen (zu bestätigen)
- A1: Die Reinigungspause zwischen zwei Vorstellungen beträgt fest 20 Minuten (aus dem ersten Entwurf, nicht aus der Fallstudie).
- A2: Die Werbung läuft vor dem Film und verlängert die Filmvorstellung. Ein KONZERT mit Film (z. B. Musikfilm mit Band) läuft ohne Werbung und Eisverkauf.
- A3: Verleihvorgaben sind Freitext für den Kinomanager. Das System prüft sie nicht.
- A4: Gesamtdeutsche Besucherzahlen schaut der Kinomanager außerhalb des Systems nach.
- A5: Im öffentlichen Wochenplan erscheinen geschlossene Veranstaltungen nicht. Externe Werbung und Presse erhalten denselben Inhalt.
- A6: Die Zwischenstufen „grob“ und „verbessert“ der Fallstudie sind beide der Status ENTWURF.
- A8: Eine Kinowoche umfasst sieben Kalendertage, gerechnet in der Ortszeit des Kinos (Europe/Berlin). Eine Vorstellung um 00:30 Uhr zählt zum neuen Tag.
- A9: Eine Vorstellung dauert höchstens 24 Stunden (INV-8). Damit reicht es, die direkten Nachbarwochen zu prüfen.
- A10: Alle Preise sind in Euro. Ein Preis von 0 Euro ist erlaubt.
- A11: Zwei Filme dürfen denselben Titel haben (Neuverfilmungen).
- A12: Das System lässt vergangene Wochen und Zeitpunkte beim Planen im Entwurf und beim Freigeben zu. Siehe offene Frage 1.
- A13: Eine Vorstellung ist von einem Umbau betroffen, sobald sich die Bestuhlung an ihrem Tag ändert. Die Anzahl der Plätze und verkaufte Kinokarten spielen keine Rolle. Es trifft also auch geschlossene Veranstaltungen und einen Rückbau, der Plätze hinzufügt.
- A14: Saal, Tag und Art einer Zusatzvorstellung sind innerhalb der Kinowoche frei wählbar. Sie beginnt in der Zukunft, ist sofort verbindlich und buchbar und unterliegt allen übrigen Planungsregeln.
- A15: Eine von Hand abgesetzte Zusatzvorstellung zählt weiter mit und gibt keinen neuen Ersatz frei. Wird sie wegen eines weiteren Umbaus abgesetzt, zählt das als neue Absetzung und darf ersetzt werden (INV-13).

- A16: `FilmKorrigieren` erhält immer alle drei Angaben (Titel, Laufzeit, Altersfreigabe); eine unveränderte wird mit ihrem bisherigen Wert übergeben.
- A17: Ein Film lässt sich jederzeit korrigieren, auch wenn schon Vorstellungen mit ihm geplant oder freigegeben sind.
- A18: Eine Korrektur ohne Änderung der Werte gelingt und meldet ebenfalls `FilmKorrigiert`.

- A19: Ein Filmplakat ist eine Adresse im Internet, das System speichert kein Bild. Beim Ansehen lädt der Browser es vom fremden Anbieter.

## Entscheidungen
- **Filme lassen sich korrigieren** (Entscheidung des Menschen, bisher Teil der offenen Frage 2). `FilmKorrigieren` ändert Titel, Laufzeit und Altersfreigabe nach denselben Regeln wie `FilmAnlegen` (INV-1, INV-2). Verleihvorgaben und Werbung bleiben unberührt. Bereits geplante Vorstellungen behalten den festgehaltenen Titel, ihre Altersfreigabe und ihr Ende. Wer die Korrektur im Entwurf übernehmen will, entfernt die Vorstellung und plant sie neu. Das Entfernen von Verleihvorgaben ist damit nicht entschieden.
- **Wochenplan bleibt ein Aggregat mit Vorstellungen als Entities.** Freigabe und Überschneidungsfreiheit im Saal müssen gemeinsam gelten. Die Größe ist überschaubar (Vorstellungen einer Woche), und nur der Kinomanager ändert den Plan.
- **Wochengrenze:** Eine Vorstellung gehört zur Woche ihres Beginns, auch wenn sie danach endet. Überschneidungen mit der vorigen und der folgenden Woche kann ein einzelner Wochenplan nicht erkennen. Das prüft der Domain Service *Wochenplanabgrenzung* beim Planen und erneut bei der Freigabe, weil beide Pläne unabhängig geändert werden. Es bleibt ein kleines Restrisiko, wenn beide Nachbarwochen im selben Augenblick freigegeben werden. Bei einem einzigen Kinomanager ist das vertretbar.
- **Eindeutigkeit je Woche:** Auch das ist eine Regel zwischen Aggregaten. *Wochenplanabgrenzung* prüft sie, das Speichern sichert sie ab. Weil jede Kinowoche am Donnerstag beginnt, sind zwei Wochen entweder gleich oder ohne gemeinsamen Tag. Es genügt, den ersten Tag zu vergleichen, und die Nachbarwochen liegen genau sieben Tage entfernt.
- **Das Filmplakat wird wie der Titel beim Planen festgehalten** (Entscheidung des Menschen). Ein neues gilt nur für danach geplante Vorstellungen. Haben Vorstellungen eines Films in einer Kinowoche verschiedene Filmplakate, zeigt die Übersicht das der frühesten Vorstellung, die eines hat.
- **Titel, Altersfreigabe, Werbung, Eisverkauf und Ende werden beim Planen festgehalten.** Eine spätere Änderung der Werbung ändert geplante Vorstellungen nicht. Sonst könnten Überschneidungen unbemerkt entstehen, und veröffentlichte Werbung und Ende passten nicht zusammen. Wer neue Werbung übernehmen will, entfernt die Vorstellung im Entwurf und plant sie neu.
- **Titel und Ende berechnet der Domain Service *Vorstellungsplanung***, weil Film und Saal eigene Aggregate sind. Die Regeln über das Ergebnis (INV-1, 2, 3, 6, 7, 8, 11, 12, 13) prüft der Wochenplan.
- **Saalname und Platzanzahl** werden erst bei der Freigabe ermittelt, bei einer Zusatzvorstellung sofort (*Planveroeffentlichung*). Umbauten während des Entwurfs sind so berücksichtigt.
- **Umbau nach der Freigabe:** `SaalUmgebaut` löst erst `SaalgroesseAnpassen` aus, dann je freigegebenem Wochenplan ab diesem Tag `VorstellungenWegenUmbauAbsetzen`. Jeder Plan wird für sich geändert.
  - Jede Vorstellung hält ab der Veröffentlichung ihre Saalgröße samt `gueltigAb` fest (INV-10). Betroffen ist, was ab dem Umbautag beginnt und mit einer älteren Bestuhlung veröffentlicht wurde.
  - Eine schon bekannte spätere Bestuhlung braucht keine eigene Prüfung: Vorstellungen aus ihrem Zeitraum halten bereits deren späteres `gueltigAb` fest.
  - Der Command ist wiederholbar. Kommt dieselbe Meldung noch einmal, bleiben Zusatzvorstellungen und Pläne unberührt, die inzwischen mit der neuen Bestuhlung veröffentlicht wurden. Ein Vergleich nur nach Datum würde sie fälschlich absetzen.
  - Die Reihenfolge zählt: Liefe das Absetzen zuerst, könnte ein Plan dazwischen noch mit der alten Größe freigegeben werden und bliebe unbemerkt.
- **Absetzungsgrund statt Ja/Nein:** Die Vorstellung merkt sich, ob der Kinomanager oder ein Saalumbau sie abgesetzt hat. Davon hängt ab, wie viele Zusatzvorstellungen erlaubt sind (INV-13). Welche Absetzung eine Zusatzvorstellung ersetzt, wird nicht festgehalten, es zählt nur die Anzahl.
- **`ZusatzvorstellungPlanen` ist ein eigener Command:** Anders als `VorstellungPlanen` veröffentlicht er sofort. Entfernen lässt sich eine Zusatzvorstellung nicht, nur absetzen.
- **Saal tauschen, Beginn oder Preis ändern** geht im Entwurf durch Entfernen und erneutes Planen. Die Vorstellung bekommt dabei eine neue Kennung. Das ist unschädlich, weil kein anderer Kontext Entwürfe kennt.
- **Wochenplan nach Tag statt nach erstem Tag suchen:** Kinobesucher wollen den aktuellen und den kommenden Plan sehen (Szenario 7), ohne den ersten Tag der Kinowoche ausrechnen zu müssen.
- **Getrennte Sichten:** `PlanungsAnsicht` zeigt dem Kinomanager Status, geschlossene und abgesetzte Vorstellungen. `WochenplanAnsicht` ist öffentlich und verrät nichts davon.

## Offene Fragen
Bis zur Klärung gilt das jeweils genannte Verhalten.

1. **Dürfen vergangene Wochen geplant oder freigegeben werden?** Heute: ja. Betroffen: INV-4, `WochenplanAnlegen`, `VorstellungPlanen`.
2. **Müssen Verleihvorgaben entfernt werden können?** Heute: nein. Eine falsch erfasste Vorgabe bleibt stehen.
3. **Erfahren externe Werbung und Presse von abgesetzten Vorstellungen und Zusatzvorstellungen?** Heute: nein, sie erhalten den Plan nur bei der Freigabe. Betroffen: `WochenplanVerteiler`.
4. **Soll das System warnen, wenn sich die Werbung eines Films nach dem Planen geändert hat?** Heute: nein. Betroffen: `PlanungsEintrag`.
5. **Soll der Kinoadmin vor einem Umbau gewarnt werden, der freigegebene Vorstellungen absetzt, und erfährt der Kinomanager davon?** Heute: Der Dialog weist den Kinoadmin allgemein auf die Folgen hin, nennt aber keine betroffenen Vorstellungen. Der Kinomanager sieht es nur in der Planung. Ein falsch eingegebenes Datum setzt unwiderruflich Vorstellungen ab und erstattet Kinokarten. Empfehlung: beides, die Warnung mit den betroffenen Vorstellungen zuerst. Betroffen: *Saalverwaltung* und eventuell ein neuer Driven Port in *Programm*.
6. **Was geschieht mit freigegebenen Vorstellungen, wenn ein Film korrigiert wird, insbesondere seine Altersfreigabe?** Heute: nichts, sie behalten die festgehaltenen Angaben. Der Kinomanager kann sie nur absetzen, und dafür ist keine Zusatzvorstellung möglich (INV-13). Betroffen: `FilmKorrigieren`, `PlanungsEintrag`.
7. **Woher kommen die Filmplakate im Betrieb?** Heute: Adresse eines fremden Anbieters. Vor echtem Betrieb zu klären sind die Nutzungsrechte (Verleiher) und der Datenschutz, weil der fremde Anbieter Aufrufe der Kinobesucher sieht. Alternative: Bild hochladen und selbst ausliefern. Betroffen: `Filmplakat`, `FilmplakatZuordnen`.

## Validator
Keine Fehler, keine Warnungen.

## Sprachprüfung
Keine Fehler. Eine Warnung ist bewusst akzeptiert, das Element steht nicht im Glossar:
- `Geldbetrag`: allgemeiner Begriff ohne eigene Kinobedeutung.

## Hinweise zum API-Vertrag
- `SaalUebernehmen`, `SaalgroesseAnpassen` und `VorstellungenWegenUmbauAbsetzen` fehlen, weil ihr Port den Akteur `system` hat.
- Der Vertrag beschreibt keine Anmeldung, weil das Modell keine kennt. Sie steht in `anmeldung.yaml`, siehe ADR 0002. Der Port *WochenplanErstellen* ist dem Kinomanager vorbehalten.

## Szenarien

Gemeinsame Ausgangslage, sofern nichts anderes angegeben ist (Zeiten in Ortszeit):
- Film „Pulp Fiction“: Laufzeit 154 Minuten, FSK16, Werbung 16 Minuten. Mit 10 Minuten Eisverkauf dauert eine Filmvorstellung 180 Minuten, eine geschlossene Veranstaltung 154 Minuten.
- „Saal 1“ hat 200 Plätze, gültig ab 01.01.2027.
- Wochenplan W im ENTWURF mit erstem Tag Donnerstag, 07.01.2027. Die Kinowoche endet am Mittwoch, 13.01.2027. Die Folgewoche beginnt am 14.01.2027.
- Heute ist der 04.01.2027.

### FilmAnlegen
Siehe `konzeption/stories/programm/film-anlegen/acceptance-tests/film-anlegen.feature`.

### FilmKorrigieren
- **Erfolg (INV-1, INV-2):** Gegeben ist ein Film „Pulp Fictoin“ mit 145 Minuten, FSK12, einer Verleihvorgabe und 16 Minuten Werbung. Wenn er auf „Pulp Fiction“, 154 Minuten und FSK16 korrigiert wird, dann hat er diese Angaben, Verleihvorgabe und Werbung bleiben, und `FilmKorrigiert` wird gemeldet.
- **Grenzfall (INV-1):** Wenn die Laufzeit auf genau 6 Stunden korrigiert wird, dann gelingt es.
- **Geplantes bleibt, Entwurf:** Gegeben ist in W eine Filmvorstellung von „Pulp Fiction“ am 08.01. von 20:00 bis 23:00 Uhr. Wenn der Film auf den Titel „Pulp Fiction (OmU)“, 160 Minuten und FSK18 korrigiert wird, dann behält die Vorstellung Titel „Pulp Fiction“, FSK16 und Ende 23:00 Uhr. Eine danach geplante Filmvorstellung trägt die neuen Angaben und dauert 186 Minuten.
- **Geplantes bleibt, freigegeben:** Gegeben ist dieselbe Vorstellung in W FREIGEGEBEN. Wenn der Film so korrigiert wird, dann zeigt der öffentliche Wochenplan weiter Titel „Pulp Fiction“, FSK16 und Ende 23:00 Uhr.
- **UngueltigeLaufzeit (INV-1):** Wenn die Laufzeit auf 0 Minuten oder auf 6 Stunden und 1 Minute korrigiert wird, dann scheitert es, und der Film bleibt unverändert.
- **FilmtitelFehlt (INV-2):** Wenn der Titel leer ist oder nur aus Leerzeichen besteht, dann scheitert es, und der Film bleibt unverändert.

### VerleihvorgabeErfassen
- **Erfolg:** Gegeben ist ein Film mit einer Vorgabe. Wenn „mindestens zwei Wochen im größten Saal“ erfasst wird, dann hat der Film beide Vorgaben, und `VerleihvorgabeErfasst` wird gemeldet.
- Fachliche Fehler gibt es nicht.

### WerbungZuordnen
- **Erfolg:** Gegeben ist ein Film mit 16 Minuten Werbung. Wenn zwei Werbespots mit zusammen 10 Minuten zugeordnet werden, dann ersetzen sie die bisherige Werbung, und `WerbungZugeordnet` wird gemeldet.
- **Geplantes bleibt:** Gegeben ist eine Vorstellung des Films am 08.01. von 20:00 bis 23:00 Uhr. Wenn die Werbung auf 10 Minuten geändert wird, dann behält die Vorstellung ihre 16 Minuten Werbung und endet weiter um 23:00 Uhr. Eine danach geplante Filmvorstellung dauert 174 Minuten.
- Fachliche Fehler gibt es nicht.

### SaalUebernehmen
- **Erfolg:** Gegeben ist, dass *Saalverwaltung* „Saal 2“ mit 10 Reihen zu 12 Plätzen ab 01.01.2027 eingerichtet hat. Wenn der Saal übernommen wird, dann kennt *Programm* „Saal 2“ mit 120 Plätzen ab diesem Tag, und `SaalUebernommen` wird gemeldet.
- Fachliche Fehler gibt es nicht.

### SaalgroesseAnpassen
- **Erfolg (INV-1):** Gegeben ist „Saal 1“ mit 200 Plätzen. Wenn ein Umbau auf 140 Plätze ab 01.07.2027 gemeldet wird, dann gelten am 30.06. noch 200 und ab dem 01.07. 140 Plätze, und `SaalgroesseAngepasst` wird gemeldet.
- **Gleicher Tag (INV-1):** Gegeben ist eine Saalgröße ab 01.07.2027. Wenn für denselben Tag eine weitere gemeldet wird, dann ersetzt sie die vorhandene.
- Fachliche Fehler gibt es nicht.

### WochenplanAnlegen
- **Erfolg (INV-9):** Gegeben ist kein Wochenplan für die Folgewoche. Wenn ein Plan mit erstem Tag 14.01. angelegt wird, dann entsteht er leer im ENTWURF, und `WochenplanAngelegt` wird gemeldet.
- **KinowocheBeginntNichtAmDonnerstag (INV-9):** Wenn ein Plan mit erstem Tag Mittwoch, 13.01., oder Freitag, 15.01., angelegt wird, dann scheitert es.
- **WochenplanExistiertBereits:** Gegeben ist W. Wenn ein weiterer Plan mit erstem Tag 07.01. angelegt wird, dann scheitert es.

### VorstellungPlanen
- **Erfolg mit Film (INV-11):** Wenn eine FILMVORSTELLUNG von „Pulp Fiction“ am 08.01. um 20:00 Uhr in Saal 1 für 11,00 EUR geplant wird, dann enthält W sie mit Titel, FSK16, 16 Minuten Werbung, 10 Minuten Eisverkauf und Ende 23:00 Uhr. Die neue `VorstellungId` wird geliefert und `VorstellungGeplant` gemeldet.
- **Erfolg ohne Werbung (INV-11):** Gegeben ist ein Film mit 90 Minuten Laufzeit und ohne Werbung. Wenn eine FILMVORSTELLUNG um 20:00 Uhr geplant wird, dann endet sie mit Eisverkauf um 21:40 Uhr.
- **Erfolg geschlossen (INV-11):** Wenn eine SCHULVERANSTALTUNG mit „Pulp Fiction“ um 10:00 Uhr ohne Kartenpreis geplant wird, dann endet sie um 12:34 Uhr und hat weder Werbung noch Eisverkauf.
- **Erfolg mit eigenem Titel:** Wenn ein KONZERT „Jazz-Abend“ mit 2 Stunden Dauer um 19:00 Uhr für 25,00 EUR geplant wird, dann endet es um 21:00 Uhr und hat weder Werbung noch Eisverkauf noch Altersfreigabe.
- **Erfolg an der Reinigungspause (INV-1):** Gegeben ist eine Vorstellung in Saal 1 bis 23:00 Uhr. Wenn die nächste dort um 23:20 Uhr beginnt, dann gelingt es.
- **Erfolg an der Wochengrenze (INV-2):** Wenn eine Filmvorstellung am 13.01. um 23:00 Uhr beginnt, dann gehört sie zu W, obwohl sie am 14.01. um 02:00 Uhr endet.
- **SaalBelegt (INV-1):** Gegeben ist eine Vorstellung in Saal 1 bis 23:00 Uhr. Wenn die nächste dort um 23:19 Uhr beginnen soll, dann scheitert es. In einem anderen freien Saal gelingt es.
- **SaalBelegt, folgende Woche:** Gegeben ist in W eine Vorstellung in Saal 1 vom 13.01., 23:00 Uhr, bis 14.01., 02:00 Uhr. Wenn im Plan der Folgewoche eine Vorstellung in Saal 1 am 14.01. um 02:10 Uhr geplant wird, dann scheitert es. Um 02:20 Uhr gelingt es.
- **SaalBelegt, vorige Woche:** Gegeben ist in der Folgewoche eine Vorstellung in Saal 1 am 14.01. um 01:00 Uhr. Wenn in W dort am 13.01. um 23:00 Uhr „Pulp Fiction“ geplant wird, dann scheitert es.
- **Abgesetztes zählt nicht:** Gegeben ist in der vorigen, freigegebenen Woche eine abgesetzte Vorstellung, die in W hineinreicht. Wenn zu dieser Zeit in W geplant wird, dann gelingt es.
- **BeginnAusserhalbDerKinowoche (INV-2):** Wenn der Beginn am 06.01. um 23:59 Uhr oder am 14.01. um 00:00 Uhr liegt, dann scheitert es.
- **WochenplanBereitsFreigegeben (INV-3):** Gegeben ist W FREIGEGEBEN. Wenn eine Vorstellung geplant wird, dann scheitert es, auch nach einem Saalumbau. Dann hilft `ZusatzvorstellungPlanen`.
- **FilmOderTitelFehlt (INV-6):** Wenn weder Film noch Titel angegeben sind, ein Titel ohne Dauer oder eine Dauer ohne Titel, dann scheitert es. Ebenso eine FILMVORSTELLUNG mit eigenem Titel statt Film.
- **FilmUndTitelAngegeben (INV-6):** Wenn neben dem Film auch Titel oder Dauer angegeben sind, dann scheitert es.
- **FilmUnbekannt:** Wenn es den angegebenen Film nicht gibt, dann scheitert es.
- **SaalUnbekannt:** Wenn es den angegebenen Saal nicht gibt, dann scheitert es.
- **SaalAmTagNichtVerfuegbar:** Gegeben ist „Saal 3“, eingerichtet ab 08.01.2027. Wenn dort am 07.01. geplant wird, dann scheitert es. Am 08.01. gelingt es.
- **UngueltigeDauer (INV-8):** Wenn ein KONZERT mit 0 Minuten oder mit mehr als 24 Stunden Dauer geplant wird, dann scheitert es.
- **KartenpreisFehlt (INV-7):** Wenn eine FILMVORSTELLUNG oder ein KONZERT ohne Kartenpreis geplant wird, dann scheitert es.
- **KartenpreisUnzulaessig (INV-7):** Wenn eine SCHULVERANSTALTUNG, PRESSEVERANSTALTUNG oder FIRMENVERANSTALTUNG mit Kartenpreis geplant wird, dann scheitert es.

### VorstellungEntfernen
- **Erfolg:** Gegeben ist W mit einer Vorstellung. Wenn sie entfernt wird, dann enthält W sie nicht mehr, ihr Saal ist zu der Zeit frei, und `VorstellungEntfernt` wird gemeldet.
- **Säle tauschen:** Gegeben sind zwei Filme zur selben Zeit in Saal 1 und Saal 2. Wenn beide entfernt und über Kreuz neu geplant werden, dann sind die Säle getauscht.
- **VorstellungUnbekannt:** Wenn W die Vorstellung nicht enthält, dann scheitert es.
- **WochenplanBereitsFreigegeben (INV-3):** Gegeben ist W FREIGEGEBEN. Wenn eine Vorstellung entfernt wird, dann scheitert es.

### WochenplanFreigeben
- **Erfolg:** Gegeben ist W mit einer Filmvorstellung und einer Schulveranstaltung. Wenn W freigegeben wird, dann ist er FREIGEGEBEN, und `WochenplanFreigegeben` enthält beide Vorstellungen mit Saalname und Platzanzahl, die Schulveranstaltung ohne Kartenpreis, Werbung und Eisverkauf. Externe Werbung und Presse erhalten nur die Filmvorstellung.
- **Platzanzahl am Tag (INV-10):** Gegeben ist ein bekannter Umbau von Saal 1 auf 140 Plätze ab 11.01. Wenn W freigegeben wird, dann haben Vorstellungen am 10.01. 200 und am 11.01. 140 Plätze. Jede hält ihre Saalgröße fest.
- **Übermittlung scheitert:** Gegeben ist, dass die externe Werbung nicht erreichbar ist. Wenn W freigegeben wird, dann bleibt er FREIGEGEBEN.
- **WochenplanBereitsFreigegeben (INV-4):** Gegeben ist W FREIGEGEBEN. Wenn er erneut freigegeben wird, dann scheitert es, und es wird nichts gemeldet.
- **WochenplanLeer (INV-4):** Gegeben ist W ohne Vorstellung. Wenn er freigegeben wird, dann scheitert es.
- **SaalBelegt:** Gegeben ist, dass W und die Folgewoche gleichzeitig bearbeitet wurden und sich zwei Vorstellungen in Saal 1 an der Wochengrenze überschneiden. Wenn einer der Pläne freigegeben wird, dann scheitert es, und der Plan bleibt im ENTWURF.

### VorstellungAbsetzen
- **Erfolg:** Gegeben ist W FREIGEGEBEN mit einer Vorstellung. Wenn sie abgesetzt wird, dann bleibt sie mit dem Grund KINOMANAGER als abgesetzt im Plan, fehlt im öffentlichen Wochenplan, und `VorstellungAbgesetzt` wird gemeldet.
- **Bis zum Beginn (INV-5):** Gegeben ist eine Vorstellung am 08.01. um 20:00 Uhr. Wenn sie um 19:59 Uhr abgesetzt wird, dann gelingt es.
- **VorstellungBereitsBegonnen (INV-5):** Gegeben ist dieselbe Vorstellung. Wenn sie um 20:00 Uhr oder später abgesetzt wird, dann scheitert es.
- **VorstellungUnbekannt:** Gegeben ist W FREIGEGEBEN. Wenn W die Vorstellung nicht enthält, dann scheitert es.
- **VorstellungBereitsAbgesetzt (INV-5):** Gegeben ist eine abgesetzte Vorstellung. Wenn sie erneut abgesetzt wird, dann scheitert es.
- **WochenplanNichtFreigegeben (INV-5):** Gegeben ist W im ENTWURF. Wenn eine Vorstellung abgesetzt wird, dann scheitert es. Im Entwurf wird sie entfernt.

### VorstellungenWegenUmbauAbsetzen
Ausgangslage: W ist FREIGEGEBEN mit Vorstellungen in Saal 1 am 10., 11. und 12.01., alle mit der Saalgröße ab 01.01. veröffentlicht.
- **Erfolg (INV-5):** Wenn Saal 1 ab 11.01. umgebaut wird, dann sind die Vorstellungen am 11. und 12.01. mit dem Grund SAALUMBAU abgesetzt, die am 10.01. nicht. `VorstellungAbgesetzt` wird zweimal gemeldet. Vorstellungen in anderen Sälen bleiben.
- **Mehrere Wochen:** Gegeben ist auch die Folgewoche FREIGEGEBEN mit einer Vorstellung in Saal 1. Wenn Saal 1 ab 11.01. umgebaut wird, dann wird sie ebenfalls abgesetzt.
- **Entwurf bleibt:** Gegeben ist die Folgewoche im ENTWURF mit einer Vorstellung in Saal 1. Wenn Saal 1 ab 11.01. umgebaut wird, dann bleibt sie geplant und erhält bei der Freigabe die neue Platzanzahl.
- **Spätere Bestuhlung bekannt:** Gegeben ist, dass bei der Freigabe schon ein Umbau ab 12.01. bekannt war. Wenn ein weiterer Umbau ab 11.01. gemeldet wird, dann wird nur die Vorstellung am 11.01. abgesetzt.
- **Wiederholung:** Gegeben ist, dass der Umbau ab 11.01. verarbeitet, danach in W eine Zusatzvorstellung in Saal 1 geplant und die Folgewoche freigegeben wurde. Wenn dieselbe Meldung noch einmal eintrifft, dann wird nichts abgesetzt und nichts gemeldet.
- **Schon begonnen:** Gegeben ist, dass es der 11.01., 21:00 Uhr ist und die Vorstellung des Tages um 20:00 Uhr begonnen hat. Wenn ein Umbau ab 11.01. gemeldet wird, dann wird nur die Vorstellung am 12.01. abgesetzt.
- Fachliche Fehler gibt es nicht.

### ZusatzvorstellungPlanen
Ausgangslage: W ist FREIGEGEBEN. Saal 1 wird ab 11.01. auf 140 Plätze umgebaut, und genau eine Vorstellung am 11.01. wurde deshalb abgesetzt. Zusatzvorstellungen gibt es noch keine.
- **Erfolg (INV-3, INV-10, INV-13):** Wenn eine FILMVORSTELLUNG von „Pulp Fiction“ am 11.01. um 20:00 Uhr in Saal 1 für 11,00 EUR als Zusatzvorstellung geplant wird, dann enthält W sie bis 23:00 Uhr. Die neue `VorstellungId` wird geliefert, und `ZusatzvorstellungGeplant` enthält sie mit 140 Plätzen. Sie steht sofort im öffentlichen Wochenplan.
- **Anderer Saal, anderer Tag:** Wenn die Zusatzvorstellung stattdessen am 09.01. in Saal 2 geplant wird, dann gelingt es.
- **WochenplanNichtFreigegeben (INV-3):** Gegeben ist die Folgewoche im ENTWURF. Wenn dort eine Zusatzvorstellung geplant wird, dann scheitert es.
- **KeinErsatzMoeglich, kein Umbau (INV-13):** Gegeben ist ein freigegebener Plan, in dem Vorstellungen nur vom Kinomanager oder gar nicht abgesetzt wurden. Wenn eine Zusatzvorstellung geplant wird, dann scheitert es. Das gilt auch, wenn ein Umbau in der Woche keine Vorstellung getroffen hat.
- **KeinErsatzMoeglich, alles ersetzt (INV-13):** Gegeben ist, dass die Absetzung schon durch eine Zusatzvorstellung ersetzt ist. Wenn eine zweite geplant wird, dann scheitert es.
- **KeinErsatzMoeglich, Ersatz von Hand abgesetzt (INV-13):** Gegeben ist, dass der Kinomanager diese Zusatzvorstellung wieder abgesetzt hat. Wenn eine weitere geplant wird, dann scheitert es.
- **Ersatz nach weiterem Umbau (INV-13):** Gegeben ist eine Zusatzvorstellung am 12.01. in Saal 2, die wegen eines Umbaus von Saal 2 abgesetzt wurde. Wenn eine weitere geplant wird, dann gelingt es. Danach ist wieder alles ersetzt.
- **BeginnNichtInDerZukunft (INV-12):** Gegeben ist, dass es der 11.01., 20:00 Uhr ist. Wenn eine Zusatzvorstellung um 20:00 Uhr oder früher geplant wird, dann scheitert es. Um 20:01 Uhr gelingt es.
- **BeginnAusserhalbDerKinowoche (INV-2):** Wenn der Beginn am 14.01. um 00:00 Uhr liegt, dann scheitert es.
- **SaalBelegt (INV-1):** Gegeben ist eine Vorstellung in Saal 2 am 11.01. bis 23:00 Uhr. Wenn dort um 23:19 Uhr eine Zusatzvorstellung geplant wird, dann scheitert es. Ebenso bei einer Überschneidung mit der Nachbarwoche.
- **FilmOderTitelFehlt (INV-6):** Wenn weder Film noch Titel mit Dauer angegeben sind, dann scheitert es.
- **FilmUndTitelAngegeben (INV-6):** Wenn neben dem Film auch Titel oder Dauer angegeben sind, dann scheitert es.
- **FilmUnbekannt:** Wenn es den angegebenen Film nicht gibt, dann scheitert es.
- **SaalUnbekannt:** Wenn es den angegebenen Saal nicht gibt, dann scheitert es.
- **SaalAmTagNichtVerfuegbar:** Gegeben ist „Saal 4“, eingerichtet ab 13.01.2027. Wenn dort am 12.01. geplant wird, dann scheitert es.
- **UngueltigeDauer (INV-8):** Wenn ein KONZERT mit 0 Minuten Dauer geplant wird, dann scheitert es.
- **KartenpreisFehlt (INV-7):** Wenn eine FILMVORSTELLUNG ohne Kartenpreis geplant wird, dann scheitert es.
- **KartenpreisUnzulaessig (INV-7):** Wenn eine SCHULVERANSTALTUNG mit Kartenpreis geplant wird, dann scheitert es.

### Abfragen
- **WochenplanAnzeigen:** Gegeben ist W FREIGEGEBEN mit Filmvorstellung, Schulveranstaltung und abgesetztem Konzert. Wenn ein Kinobesucher den Plan zum 09.01. ansieht, dann sieht er nur die Filmvorstellung.
- **WochenplanAnzeigen, WochenplanUnbekannt:** Wenn es zu dem Tag keinen Plan gibt oder er im ENTWURF ist, dann scheitert die Abfrage in beiden Fällen gleich.
- **WochenplanungAnzeigen:** Wenn der Kinomanager die Planung zum 09.01. ansieht, dann sieht er W in jedem Status mit allen Vorstellungen, abgesetzte mit ihrem Grund. Zusatzvorstellungen sind gekennzeichnet, und er sieht, wie viele noch möglich sind.
- **WochenplanungAnzeigen, WochenplanUnbekannt:** Wenn es zu dem Tag keinen Plan gibt, dann scheitert die Abfrage.
- **FilmeZurPlanungAnzeigen:** Siehe `konzeption/stories/programm/filme-zur-planung-anzeigen/acceptance-tests/filme-zur-planung-anzeigen.feature`.
- **SaeleZurPlanungAnzeigen:** Gegeben ist der Umbau von Saal 1 ab 01.07.2027 auf 140 Plätze und „Saal 3“ ab 08.01.2027. Wenn die Säle zum 07.01. angezeigt werden, dann hat Saal 1 200 Plätze und Saal 3 fehlt.
