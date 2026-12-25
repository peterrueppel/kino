# Abrechnung: Notizen

Status: **Discover abgeschlossen (Gerüst)**. Szenarien und API-Vertrag entstehen mit `/design-context Abrechnung`.

## Bestätigt
- Die Kinowoche beginnt am Donnerstag, wie in *Programm*.
- Rückgaben mindern verkaufte Kinokarten und Einnahmen der Vorstellung.

- Abgesetzte Vorstellungen bleiben sichtbar, ohne verkaufte Kinokarten mit 0 (2026-12-25/E86). Die Auslastung kennzeichnet sie (2026-12-25/E99).
- Eine Rückgabe, die erst nach der Wochenabrechnung eingeht (z. B. bar bezahlte Kinokarten einer abgesetzten Vorstellung), zieht die nächste Wochenabrechnung ab (INV-3, 2026-12-25/E87). „Nächste“ heißt: die als nächste erstellte.

## Annahmen (zu bestätigen)
- A1: Der Kinoadmin löst die Wochenabrechnung aus, wie heute den CSV-Export.
- A2: Einnahmen aus geschlossenen Veranstaltungen (z. B. Saalmiete) laufen außerhalb des Systems.
- A3: Statistik bedeutet vorerst Auslastung und Einnahmen je Vorstellung.

## Offene Fragen
- Übergabe an SAP weiterhin als CSV-Datei oder über eine Schnittstelle?
