<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Saalbetrieb

Tagesabläufe je Saal bereitstellen und Kinokarten beim Einlass kontrollieren.

Übergeordnet: [Bausteinsicht Ebene 0](../bausteinsicht-ebene-0.md)

```mermaid
%%{init: {"class": {"hideEmptyMembersBox": true}}}%%
classDiagram
    direction LR
    namespace DrivingPorts {
        class P1["AblaufplaeneAnsehen"] {
            <<Driving Port>>
            TagesablaufplanAnzeigen() Tagesablaufplan
            GesamtablaufplanAnzeigen() Gesamtablaufplan
        }
        class P2["EinlassKontrollieren"] {
            <<Driving Port>>
            EinlassAnzeigen() list~Einlass~
            KinokarteEntwerten()
        }
        class P3["ProgrammUndVerkaeufeUebernehmen"] {
            <<Driving Port>>
            TagesablaufErstellen()
            VorstellungErgaenzen()
            VorstellungStreichen()
            KinokarteBereitstellen()
            KinokarteSperren()
        }
    }
    namespace Kernklassen {
        class K1["Tagesablauf"] {
            <<Aggregate Root>>
            id : TagesablaufId
            saalId : SaalId
            saalName : string
            tag : date
            ablaufpunkte : list~Ablaufpunkt~
            TagesablaufErstellen()
            VorstellungErgaenzen()
            VorstellungStreichen()
        }
        class K2["Kinokarte"] {
            <<Aggregate Root>>
            id : Kartennummer
            vorstellungId : VorstellungId
            platz : string
            entwertet : boolean
            gesperrt : boolean
            KinokarteBereitstellen()
            KinokarteEntwerten()
            KinokarteSperren()
        }
        class V2["Ablaufpunkt"] {
            <<Value Object>>
            vorstellungId : VorstellungId
            art : AblaufpunktArt
            bezeichnung : string
            beginn : datetime
            ende : datetime
            sonderveranstaltung : boolean
        }
        class V3["VorstellungId"] {
            <<Value Object>>
            wert : uuid
        }
        class V1["SaalId"] {
            <<Value Object>>
            wert : uuid
        }
    }
    namespace DrivenPorts {
        class D1["TagesablaufRepository"] {
            <<Driven Port, repository>>
            findeZuVorstellung() TagesablaufId
            findeZuSaalUndTag() TagesablaufId
            findeZuTag() list~TagesablaufId~
        }
        class D2["KinokarteRepository"] {
            <<Driven Port, repository>>
        }
    }
    K1 *-- V1
    K1 *-- "*" V2
    K2 *-- V3
    V2 *-- V3
    P2 ..> K2
    P3 ..> K1
    P3 ..> K2
    K1 <.. D1
    K2 <.. D2
```

Ausgefüllte Raute: Bestandteil. Gestrichelter Pfeil: nutzt oder verweist über die Identity. Parameter und Fehler der Operationen sowie Value Objects, die nur in Events oder Ports vorkommen, stehen in den Tabellen.

## Kernklassen

| Klasse | Art | Beschreibung |
|---|---|---|
| `Tagesablauf` | Aggregate Root | Ablauf eines Tages in einem Saal. |
| `Kinokarte` | Aggregate Root | Zutrittsberechtigung für eine Vorstellung. Beim Einlass wird ihr Code (z. B. QR-Code) gescannt, vom Ausdruck oder vom Handy. |
| `Ablaufpunkt` | Value Object | Minutengenauer Abschnitt im Tagesablauf eines Saals. |
| `Einlass` | Value Object (nur in Events oder Ports) | Zeitraum, in dem die Kinokarten einer Vorstellung kontrolliert werden. Ergibt sich aus ihren Ablaufpunkten |
| `VorstellungId` | Value Object | Kennung der Vorstellung aus Programm. |
| `SaalId` | Value Object | Kennung des Saals aus Saalverwaltung. |

## Aufzählungen

| Name | Werte |
|---|---|
| `AblaufpunktArt` | `WERBUNG`, `EISVERKAUF`, `VERANSTALTUNG` |

## Driving Ports

| Port | Akteur | Operation | Art | Parameter | Ergebnis | Fehler | ausgelöst durch |
|---|---|---|---|---|---|---|---|
| `AblaufplaeneAnsehen` | Betriebsmitarbeiter | `TagesablaufplanAnzeigen` | Query | `saalId: SaalId`, `tag: date` | `Tagesablaufplan` | `TagesablaufUnbekannt` |  |
| `AblaufplaeneAnsehen` | Betriebsmitarbeiter | `GesamtablaufplanAnzeigen` | Query | `tag: date` | `Gesamtablaufplan` |  |  |
| `EinlassKontrollieren` | Einlasser | `EinlassAnzeigen` | Query |  | `list<Einlass>` |  |  |
| `EinlassKontrollieren` | Einlasser | `KinokarteEntwerten` | Command | `vorstellungId: VorstellungId` |  | `KinokarteUnbekannt`, `KinokarteGesperrt`, `KinokarteBereitsEntwertet`, `FalscheVorstellung`, `KeinEinlass` |  |
| `ProgrammUndVerkaeufeUebernehmen` | system | `TagesablaufErstellen` | Command | `saalId: SaalId`, `saalName: string`, `tag: date`, `ablaufpunkte: list<Ablaufpunkt>` |  |  | `Programm.WochenplanFreigegeben` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `VorstellungErgaenzen` | Command | `ablaufpunkte: list<Ablaufpunkt>` |  |  | `Programm.ZusatzvorstellungGeplant` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `VorstellungStreichen` | Command | `vorstellungId: VorstellungId` |  |  | `Programm.VorstellungAbgesetzt` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `KinokarteBereitstellen` | Command | `kartennummer: Kartennummer`, `vorstellungId: VorstellungId`, `platz: string` |  |  | `Kartenverkauf.KinokartenVerkauft` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `KinokarteSperren` | Command |  |  |  | `Kartenverkauf.KinokartenZurueckgegeben` |

## Driven Ports

Repositories bieten zusätzlich die Standardoperationen zum Laden und Speichern.

| Port | Art | Operation | Parameter | Ergebnis | Zweck |
|---|---|---|---|---|---|
| `TagesablaufRepository` | repository | `findeZuVorstellung` | `vorstellungId: VorstellungId` | `TagesablaufId` | Bestand von `Tagesablauf` |
| `TagesablaufRepository` | repository | `findeZuSaalUndTag` | `saalId: SaalId`, `tag: date` | `TagesablaufId` |  |
| `TagesablaufRepository` | repository | `findeZuTag` | `tag: date` | `list<TagesablaufId>` |  |
| `KinokarteRepository` | repository |  |  |  | Bestand von `Kinokarte` |
