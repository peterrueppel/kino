# Saalbetrieb: Notizen

Status: **Discover abgeschlossen (Gerüst)**. Szenarien und API-Vertrag entstehen mit `/design-context Saalbetrieb`.

## Bestätigt
- Beim Einlass wird der Code der Kinokarte gescannt, vom Ausdruck oder vom Handy.

## Annahmen (zu bestätigen)
- A1: Beim Scannen wird die Karte entwertet. Das ist nötig, weil sich selbst gedruckte und digitale Karten beliebig kopieren lassen: Nur die erste Kopie erhält Zutritt.
- A2: Eine Vorstellung gehört zu dem Tag, an dem sie beginnt, auch wenn sie nach Mitternacht endet.
- A3: Für geschlossene Veranstaltungen gibt es keine Kartenkontrolle.
- A4: Auch Konzerte werden im Plan als Sonderveranstaltung markiert.

## Entscheidungen
- `VorstellungId` und `SaalId` sind hier Value Objects, weil die zugehörigen Aggregate in anderen Kontexten liegen.

## Offene Fragen
- Wer legt den Eisverkauf fest, und wann findet er statt (zwischen Werbung und Film)? Verlängert er die Vorstellung? Dann müsste *Programm* ihn bei der Planung berücksichtigen. Bis dahin gibt es nur die Ablaufpunkt-Art EISVERKAUF.
