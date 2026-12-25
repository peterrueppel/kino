# Saalbetrieb: Notizen

Status: **Discover abgeschlossen (Gerüst)**. Szenarien und API-Vertrag entstehen mit `/design-context Saalbetrieb`.

## Bestätigt
- Der Eisverkauf dauert 10 Minuten und liegt zwischen Werbung und Film. Es gibt ihn nur bei Filmvorstellungen. *Programm* legt ihn fest und veröffentlicht ihn mit dem Wochenplan.
- Geschlossene Veranstaltungen laufen ohne Werbung und Eisverkauf.
- Beim Einlass wird der Code der Kinokarte gescannt, vom Ausdruck oder vom Handy.
- Einlass ist von 1 Stunde vor Beginn der Vorstellung bis 30 Minuten nach Beginn des Films. Vorher und nachher gibt es keinen Zutritt (2026-12-25/E146).

## Annahmen (zu bestätigen)
- A1: Beim Scannen wird die Kinokarte entwertet. Das ist nötig, weil sich selbst gedruckte und digitale Kinokarten beliebig kopieren lassen: Nur die erste Kopie erhält Zutritt.
- A2: Eine Vorstellung gehört zu dem Tag, an dem sie beginnt, auch wenn sie nach Mitternacht endet.
- A3: Für geschlossene Veranstaltungen gibt es keine Kontrolle von Kinokarten.
- A4: Auch Konzerte werden im Plan als Sonderveranstaltung markiert.

## Entscheidungen
- `VorstellungId` und `SaalId` sind hier Value Objects, weil die zugehörigen Aggregate in anderen Kontexten liegen.

## Offene Fragen
Derzeit keine.
