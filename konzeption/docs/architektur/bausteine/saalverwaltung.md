<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Saalverwaltung

Säle des Kinos und ihre Bestuhlung pflegen, einschließlich zeitlich begrenzter Umbauten.

Übergeordnet: [Bausteinsicht Ebene 0](../bausteinsicht-ebene-0.md)

```mermaid
%%{init: {"class": {"hideEmptyMembersBox": true}}}%%
classDiagram
    direction LR
    namespace DrivingPorts {
        class P1["SaeleVerwalten"] {
            <<Driving Port>>
            SaalEinrichten()
            SaalUmbauen()
            SaeleAnzeigen() list~SaalUebersicht~
        }
    }
    namespace Kernklassen {
        class K1["Saal"] {
            <<Aggregate Root>>
            id : SaalId
            name : string
            bestuhlungen : list~Bestuhlung~
            SaalEinrichten()
            SaalUmbauen()
        }
        class V2["Reihe"] {
            <<Value Object>>
            bezeichnung : string
            anzahlPlaetze : integer
        }
        class V3["Saalplan"] {
            <<Value Object>>
            reihen : list~Reihe~
        }
        class V1["Bestuhlung"] {
            <<Value Object>>
            gueltigAb : date
            saalplan : Saalplan
        }
    }
    namespace DrivenPorts {
        class D1["SaalRepository"] {
            <<Driven Port, repository>>
            findeZuName() SaalId
        }
        class D2["SaalEreignisse"] {
            <<Driven Port, publisher>>
        }
    }
    K1 *-- "*" V1
    V3 *-- "*" V2
    V1 *-- V3
    P1 ..> K1
    K1 <.. D1
```

Ausgefüllte Raute: Bestandteil. Gestrichelter Pfeil: nutzt oder verweist über die Identity. Parameter und Fehler der Operationen sowie Value Objects, die nur in Events oder Ports vorkommen, stehen in den Tabellen.

## Kernklassen

| Klasse | Art | Beschreibung |
|---|---|---|
| `Saal` | Aggregate Root |  |
| `Reihe` | Value Object |  |
| `Saalplan` | Value Object | Die Reihen eines Saals. Die Zählung muss nicht bei 1 beginnen (Umbau: erste Reihe ist 6). |
| `Bestuhlung` | Value Object | Saalplan, der ab einem Tag gilt, bis eine spätere Bestuhlung ihn ablöst. |

## Driving Ports

| Port | Akteur | Operation | Art | Parameter | Ergebnis | Fehler | ausgelöst durch |
|---|---|---|---|---|---|---|---|
| `SaeleVerwalten` | Kinoadmin | `SaalEinrichten` | Command | `name: string`, `saalplan: Saalplan`, `gueltigAb: date` |  | `SaalnameBereitsVergeben` |  |
| `SaeleVerwalten` | Kinoadmin | `SaalUmbauen` | Command | `saalplan: Saalplan`, `gueltigAb: date` |  | `UmbauAmSelbenTagVorhanden` |  |
| `SaeleVerwalten` | Kinoadmin | `SaeleAnzeigen` | Query |  | `list<SaalUebersicht>` |  |  |

## Driven Ports

Repositories bieten zusätzlich die Standardoperationen zum Laden und Speichern.

| Port | Art | Operation | Parameter | Ergebnis | Zweck |
|---|---|---|---|---|---|
| `SaalRepository` | repository | `findeZuName` | `name: string` | `SaalId` | Bestand von `Saal` |
| `SaalEreignisse` | publisher |  |  |  | Veröffentlicht: `SaalEingerichtet`, `SaalUmgebaut` |
