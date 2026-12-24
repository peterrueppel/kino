# Context Map

> Stand: Discover abgeschlossen, Schnitt bestätigt. Grundlage: Fallstudie Kinosystem.

## Kontexte

| Kontext | Klassifikation | Verantwortung |
|---|---|---|
| **Programm** | core | Wochenplan aus Filmen, Sälen, Verleihvorgaben und Buchungsplänen erstellen, Kartenpreise festlegen und den Plan freigeben |
| **Kartenverkauf** | core | Kinokarten online und an der Kasse im selben Prozess verkaufen und zurücknehmen, ohne Doppelbelegung |
| **Saalverwaltung** | supporting | Säle und ihre Bestuhlung pflegen, einschließlich zeitlich begrenzter Umbauten |
| **Saalbetrieb** | supporting | Tagesabläufe je Saal bereitstellen und Kinokarten beim Einlass kontrollieren |
| **Abrechnung** | generic | Verkaufte Karten, Einnahmen und Auslastung auswerten und an die Buchhaltung geben |

## Beziehungen zwischen Kontexten

Muster überall: Customer–Supplier, Published Language (Events) im Upstream, Anti-Corruption Layer im Downstream.

| Upstream | Downstream | Ausgetauschte Events |
|---|---|---|
| Saalverwaltung | Programm | `SaalEingerichtet`, `SaalUmgebaut` |
| Saalverwaltung | Kartenverkauf | `SaalEingerichtet`, `SaalUmgebaut` |
| Programm | Kartenverkauf | `WochenplanFreigegeben`, `VorstellungAbgesetzt` |
| Programm | Saalbetrieb | `WochenplanFreigegeben`, `VorstellungAbgesetzt` |
| Programm | Abrechnung | `WochenplanFreigegeben`, `VorstellungAbgesetzt` |
| Kartenverkauf | Saalbetrieb | `KartenVerkauft`, `KartenZurueckgegeben` |
| Kartenverkauf | Abrechnung | `KartenVerkauft`, `KartenZurueckgegeben` |

```mermaid
flowchart LR
    S["Saalverwaltung<br/>(supporting)"]
    P["Programm<br/>(core)"]
    K["Kartenverkauf<br/>(core)"]
    B["Saalbetrieb<br/>(supporting)"]
    A["Abrechnung<br/>(generic)"]
    S -- "SaalEingerichtet<br/>SaalUmgebaut" --> P
    S -- "SaalEingerichtet<br/>SaalUmgebaut" --> K
    P -- "WochenplanFreigegeben<br/>VorstellungAbgesetzt" --> K
    P -- "WochenplanFreigegeben<br/>VorstellungAbgesetzt" --> B
    P -- "WochenplanFreigegeben<br/>VorstellungAbgesetzt" --> A
    K -- "KartenVerkauft<br/>KartenZurueckgegeben" --> B
    K -- "KartenVerkauft<br/>KartenZurueckgegeben" --> A
```

## Externe Systeme

| System | Angebunden über | Zweck |
|---|---|---|
| Externe Werbung, Presse | Programm, Port `WochenplanVerteiler` | erhalten den freigegebenen Wochenplan |
| Bezahlsystem | Kartenverkauf, Port `Bezahlsystem` | unbare Zahlungen und Erstattungen |
| E-Mail-Versand | Kartenverkauf, Port `Kundenbenachrichtigung` | Kinokarten zustellen, abgesetzte Vorstellungen mitteilen |
| Buchhaltung (SAP) | Abrechnung, Port `Buchhaltung` | erhält die Wochenabrechnung |

Werbeagentur und Verleiher sind Partner ohne Systemanbindung: Der Kinomanager erfasst ihre Vorgaben in *Programm*.

## Entscheidungen
- **Reservierung und Verkauf in einem Kontext:** Ob ein Platz frei, reserviert oder verkauft ist, muss sofort konsistent sein. Der frühere Kontext *Reservierung* ist in *Kartenverkauf* aufgegangen.
- **Ein Kaufprozess, keine Vorbestellung:** Abweichend von der Fallstudie gibt es keine Reservierungsnummer und kein Abholen. Eine Reservierung hält Plätze nur bis zum Abschluss des Kaufs und verlässt *Kartenverkauf* nie. Kasse und Kinobesucher nutzen denselben Port.
- **Digitale Kinokarte:** Die Kartennummer in `KartenVerkauft` ist der Inhalt des Codes auf der Karte. *Saalbetrieb* prüft und entwertet sie beim Einlass ohne Rückfrage bei *Kartenverkauf*.
- **Preise in Programm:** Der Kinomanager legt den Kartenpreis je Vorstellung bei der Planung fest. Er kommt mit `WochenplanFreigegeben` in den *Kartenverkauf*.
- **Rückgabe und Absetzen:** Beides führt zu `KartenZurueckgegeben`. *Saalbetrieb* sperrt die Karten, *Abrechnung* mindert die Einnahmen.
- **Säle eigenständig:** Der Kinoadmin pflegt sie unabhängig vom Programm. *Programm* übernimmt nur Name und Größe, *Kartenverkauf* die ganze Bestuhlung.
- **Zwei Kernkontexte:** *Programm* wird zuerst ausgearbeitet, weil *Kartenverkauf* seine Events braucht.
- **Buchbar erst mit Freigabe:** Kein Kontext erfährt von Entwürfen. `WochenplanFreigegeben` enthält alle Vorstellungen der Woche.
- **Sonderveranstaltungen:** Nur Konzerte werden verkauft. Schul-, Presse- und Firmenveranstaltungen belegen den Saal und stehen im Tagesablaufplan, *Kartenverkauf* und *Abrechnung* ignorieren sie.
- **Auslastung** sieht der Kinomanager in *Abrechnung* ein. Es fließt kein Event zurück zu *Programm*, so bleiben die Abhängigkeiten zyklenfrei.
- **Kopien statt Rückfragen:** Jeder Downstream hält, was er braucht, als eigene Kopie. `VorstellungId` und `SaalId` dienen als gemeinsame Korrelation.
