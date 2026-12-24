<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Kontextdiagramm: kino

Kinosystem für Programmplanung und Sitzplatzreservierung

Das System als Ganzes mit seinen Akteuren und den externen Systemen. Die Pfeile nennen die Ports, über die der Austausch läuft.

```mermaid
flowchart LR
    A1(["Kinomanager"]):::person
    A2(["Kinoadmin"]):::person
    A3(["Kinobesucher"]):::person
    A4(["Kassenmitarbeiter"]):::person
    A5(["Betriebsmitarbeiter"]):::person
    A6(["Einlasser"]):::person
    S["kino"]:::baustein
    X1["Buchhaltung (SAP)"]:::extern
    X2["Bezahlsystem"]:::extern
    X3["E-Mail-Versand"]:::extern
    X4["Externe Werbung"]:::extern
    X5["Presse"]:::extern
    A1 -- "Auswerten<br/>WochenplanErstellen" --> S
    A2 -- "WocheAbrechnen<br/>SaeleVerwalten" --> S
    A3 -- "KinokartenKaufen<br/>WochenplanAnsehen" --> S
    A4 -- "KinokartenKaufen" --> S
    A5 -- "AblaufplaeneAnsehen" --> S
    A6 -- "EinlassKontrollieren" --> S
    S -- "Buchhaltung" --> X1
    S -- "Bezahlsystem" --> X2
    S -- "Kinobesucherbenachrichtigung" --> X3
    S -- "WochenplanVerteiler" --> X4
    S -- "WochenplanVerteiler" --> X5
    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef baustein fill:#1168bd,stroke:#0b4884,color:#fff
    classDef extern fill:#6b6b6b,stroke:#4a4a4a,color:#fff
```

## Akteure

| Akteur | nutzt Port | Kontext |
|---|---|---|
| Kinomanager | `Auswerten` | [Abrechnung](bausteine/abrechnung.md) |
| Kinomanager | `WochenplanErstellen` | [Programm](bausteine/programm.md) |
| Kinoadmin | `WocheAbrechnen` | [Abrechnung](bausteine/abrechnung.md) |
| Kinoadmin | `SaeleVerwalten` | [Saalverwaltung](bausteine/saalverwaltung.md) |
| Kinobesucher | `KinokartenKaufen` | [Kartenverkauf](bausteine/kartenverkauf.md) |
| Kinobesucher | `WochenplanAnsehen` | [Programm](bausteine/programm.md) |
| Kassenmitarbeiter | `KinokartenKaufen` | [Kartenverkauf](bausteine/kartenverkauf.md) |
| Betriebsmitarbeiter | `AblaufplaeneAnsehen` | [Saalbetrieb](bausteine/saalbetrieb.md) |
| Einlasser | `EinlassKontrollieren` | [Saalbetrieb](bausteine/saalbetrieb.md) |

## Externe Systeme

| Externes System | angebunden über Port | Kontext | Zweck |
|---|---|---|---|
| Buchhaltung (SAP) | `Buchhaltung` | [Abrechnung](bausteine/abrechnung.md) | Externe Buchhaltungssoftware (SAP) |
| Bezahlsystem | `Bezahlsystem` | [Kartenverkauf](bausteine/kartenverkauf.md) | Externes Bezahlsystem für unbare Zahlungen |
| E-Mail-Versand | `Kinobesucherbenachrichtigung` | [Kartenverkauf](bausteine/kartenverkauf.md) | Nachrichten per E-Mail an Kinobesucher |
| Externe Werbung | `WochenplanVerteiler` | [Programm](bausteine/programm.md) | Übermittelt den freigegebenen Wochenplan an externe Werbung und Presse, als Folge von WochenplanFreigegeben. Ein Fehlschlag macht die Freigabe nicht rückgängig. |
| Presse | `WochenplanVerteiler` | [Programm](bausteine/programm.md) | Übermittelt den freigegebenen Wochenplan an externe Werbung und Presse, als Folge von WochenplanFreigegeben. Ein Fehlschlag macht die Freigabe nicht rückgängig. |
