<!-- Erzeugt aus fabric.yaml und umsetzung/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Ebene 0: kino

Die Bausteine der obersten Ebene sind die Bounded Contexts. Pfeile zwischen ihnen nennen die ausgetauschten Events, die Pfeilrichtung geht vom veröffentlichenden zum konsumierenden Kontext. Die Muster der Beziehungen stehen in der [Context Map](../../../umsetzung/domain/context-map.md).

```mermaid
flowchart TB
    A1(["Kinomanager"]):::person
    A2(["Kinoadmin"]):::person
    A3(["Kinobesucher"]):::person
    A4(["Kassenmitarbeiter"]):::person
    A5(["Betriebsmitarbeiter"]):::person
    A6(["Einlasser"]):::person
    subgraph S["kino"]
        C1["Abrechnung<br/>(generic)"]:::baustein
        C2["Kartenverkauf<br/>(core)"]:::baustein
        C3["Programm<br/>(core)"]:::baustein
        C4["Saalbetrieb<br/>(supporting)"]:::baustein
        C5["Saalverwaltung<br/>(supporting)"]:::baustein
    end
    X1["Buchhaltung (SAP)"]:::extern
    X2["Bezahlsystem"]:::extern
    X3["E-Mail-Versand"]:::extern
    X4["Externe Werbung"]:::extern
    X5["Presse"]:::extern
    A1 --> C1
    A2 --> C1
    A3 --> C2
    A4 --> C2
    A1 --> C3
    A3 --> C3
    A5 --> C4
    A6 --> C4
    A2 --> C5
    C3 -- "WochenplanFreigegeben<br/>ZusatzvorstellungGeplant<br/>VorstellungAbgesetzt" --> C1
    C2 -- "KinokartenVerkauft<br/>KinokartenZurueckgegeben" --> C1
    C5 -- "SaalEingerichtet<br/>SaalUmgebaut" --> C2
    C3 -- "WochenplanFreigegeben<br/>ZusatzvorstellungGeplant<br/>VorstellungAbgesetzt" --> C2
    C5 -- "SaalEingerichtet<br/>SaalUmgebaut" --> C3
    C3 -- "WochenplanFreigegeben<br/>ZusatzvorstellungGeplant<br/>VorstellungAbgesetzt" --> C4
    C2 -- "KinokartenVerkauft<br/>KinokartenZurueckgegeben" --> C4
    C1 --> X1
    C2 --> X2
    C2 --> X3
    C3 --> X4
    C3 --> X5
    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef baustein fill:#1168bd,stroke:#0b4884,color:#fff
    classDef extern fill:#6b6b6b,stroke:#4a4a4a,color:#fff
```

## Bausteine

| Baustein | Klassifikation | Verantwortung | Driving Ports | Driven Ports |
|---|---|---|---|---|
| [Abrechnung](bausteine/abrechnung.md) | generic | Verkaufte Kinokarten, Einnahmen und Auslastung je Vorstellung auswerten und wöchentlich an die Buchhaltung geben. | `Auswerten`, `WocheAbrechnen`, `ProgrammUndVerkaeufeUebernehmen` | `VorstellungsabrechnungRepository`, `WochenabrechnungRepository`, `Buchhaltung` |
| [Kartenverkauf](bausteine/kartenverkauf.md) | core | Kinokarten verkaufen und zurücknehmen, online und an der Kasse im selben Prozess, ohne dass ein Platz doppelt vergeben wird. | `KinokartenKaufen`, `ProgrammUndSaalaenderungenUebernehmen`, `ReservierungenUeberwachen` | `SaalRepository`, `VorstellungRepository`, `Bezahlsystem`, `Kinobesucherbenachrichtigung`, `VerkaufsEreignisse` |
| [Programm](bausteine/programm.md) | core | Wochenplan aus Filmen, Sälen, Verleihvorgaben und Buchungsplänen erstellen, Kartenpreise festlegen und den Plan freigeben. | `WochenplanErstellen`, `WochenplanAnsehen`, `SaalaenderungenUebernehmen` | `FilmRepository`, `SaalRepository`, `WochenplanRepository`, `WochenplanVerteiler`, `ProgrammEreignisse` |
| [Saalbetrieb](bausteine/saalbetrieb.md) | supporting | Tagesabläufe je Saal bereitstellen und Kinokarten beim Einlass kontrollieren. | `AblaufplaeneAnsehen`, `EinlassKontrollieren`, `ProgrammUndVerkaeufeUebernehmen` | `TagesablaufRepository`, `KinokarteRepository` |
| [Saalverwaltung](bausteine/saalverwaltung.md) | supporting | Säle des Kinos und ihre Bestuhlung pflegen, einschließlich zeitlich begrenzter Umbauten. | `SaeleVerwalten` | `SaalRepository`, `SaalEreignisse` |

## Beziehungen

| Von | Nach | Events |
|---|---|---|
| Programm | Abrechnung | `WochenplanFreigegeben`, `ZusatzvorstellungGeplant`, `VorstellungAbgesetzt` |
| Kartenverkauf | Abrechnung | `KinokartenVerkauft`, `KinokartenZurueckgegeben` |
| Saalverwaltung | Kartenverkauf | `SaalEingerichtet`, `SaalUmgebaut` |
| Programm | Kartenverkauf | `WochenplanFreigegeben`, `ZusatzvorstellungGeplant`, `VorstellungAbgesetzt` |
| Saalverwaltung | Programm | `SaalEingerichtet`, `SaalUmgebaut` |
| Programm | Saalbetrieb | `WochenplanFreigegeben`, `ZusatzvorstellungGeplant`, `VorstellungAbgesetzt` |
| Kartenverkauf | Saalbetrieb | `KinokartenVerkauft`, `KinokartenZurueckgegeben` |
