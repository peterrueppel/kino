<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Abrechnung

Verkaufte Kinokarten, Einnahmen und Auslastung je Vorstellung auswerten und wöchentlich an die Buchhaltung geben.

Übergeordnet: [Bausteinsicht Ebene 0](../bausteinsicht-ebene-0.md)

```mermaid
%%{init: {"class": {"hideEmptyMembersBox": true}}}%%
classDiagram
    direction LR
    namespace DrivingPorts {
        class P1["Auswerten"] {
            <<Driving Port>>
            AuslastungAnzeigen() list~Auslastung~
        }
        class P2["WocheAbrechnen"] {
            <<Driving Port>>
            WochenabrechnungErstellen()
        }
        class P3["ProgrammUndVerkaeufeUebernehmen"] {
            <<Driving Port>>
            VorstellungsabrechnungEroeffnen()
            VerkaufVerbuchen()
            RueckgabeVerbuchen()
            AbsetzungVermerken()
        }
    }
    namespace Kernklassen {
        class K1["Vorstellungsabrechnung"] {
            <<Aggregate Root>>
            id : VorstellungId
            titel : string
            beginn : datetime
            platzanzahl : integer
            verkaufteKinokarten : integer
            einnahmen : Geldbetrag
            verbuchteAuftraege : list~string~
            zurueckgegebeneKinokarten : list~string~
            abgesetzt : boolean
            VorstellungsabrechnungEroeffnen()
            VerkaufVerbuchen()
            RueckgabeVerbuchen()
            AbsetzungVermerken()
        }
        class K2["Wochenabrechnung"] {
            <<Aggregate Root>>
            id : WochenabrechnungId
            ersterTag : date
            positionen : list~Abrechnungsposition~
            WochenabrechnungErstellen()
        }
        class V1["Geldbetrag"] {
            <<Value Object>>
            betrag : decimal
            waehrung : string
        }
        class V2["Abrechnungsposition"] {
            <<Value Object>>
            vorstellungId : VorstellungId
            titel : string
            beginn : datetime
            verkaufteKinokarten : integer
            einnahmen : Geldbetrag
        }
        class S1["Wochenabschluss"] {
            <<Domain Service>>
        }
    }
    namespace DrivenPorts {
        class D1["VorstellungsabrechnungRepository"] {
            <<Driven Port, repository>>
            findeImZeitraum() list~VorstellungId~
            findeSeitAbrechnungGeaenderte() list~VorstellungId~
        }
        class D2["WochenabrechnungRepository"] {
            <<Driven Port, repository>>
            findeZuErstemTag() WochenabrechnungId
            findeZuVorstellung() list~WochenabrechnungId~
        }
        class D3["Buchhaltung"] {
            <<Driven Port, gateway>>
            einnahmenVerbuchen()
        }
    }
    K1 *-- V1
    K2 *-- "*" V2
    V2 *-- V1
    K2 ..> S1
    P2 ..> K2
    P3 ..> K1
    K1 <.. D1
    K2 <.. D2
```

Ausgefüllte Raute: Bestandteil. Gestrichelter Pfeil: nutzt oder verweist über die Identity. Parameter und Fehler der Operationen sowie Value Objects, die nur in Events oder Ports vorkommen, stehen in den Tabellen.

## Kernklassen

| Klasse | Art | Beschreibung |
|---|---|---|
| `Vorstellungsabrechnung` | Aggregate Root | Laufende Summen einer Vorstellung. |
| `Wochenabrechnung` | Aggregate Root | Abgeschlossene Zusammenstellung einer Kinowoche für die Buchhaltung. |
| `Geldbetrag` | Value Object |  |
| `Abrechnungsposition` | Value Object | Zahlen einer Vorstellung in einer Wochenabrechnung. Zieht sie Rückgaben einer schon abgerechneten Vorstellung ab, sind verkaufteKinokarten und einnahmen negativ |
| `Wochenabschluss` | Domain Service | Bildet aus den Vorstellungsabrechnungen einer Kinowoche die Positionen, vergleicht schon abgerechnete Vorstellungen mit ihrem jetzigen Stand (INV-3) und prüft, ob die Woche schon abgerechnet ist. |

## Driving Ports

| Port | Akteur | Operation | Art | Parameter | Ergebnis | Fehler | ausgelöst durch |
|---|---|---|---|---|---|---|---|
| `Auswerten` | Kinomanager | `AuslastungAnzeigen` | Query | `von: date`, `bis: date` | `list<Auslastung>` |  |  |
| `WocheAbrechnen` | Kinoadmin | `WochenabrechnungErstellen` | Command | `ersterTag: date` |  | `KinowocheBeginntNichtAmDonnerstag`, `KinowocheNichtBeendet`, `KinowocheBereitsAbgerechnet` |  |
| `ProgrammUndVerkaeufeUebernehmen` | system | `VorstellungsabrechnungEroeffnen` | Command | `vorstellungId: VorstellungId`, `titel: string`, `beginn: datetime`, `platzanzahl: integer` |  |  | `Programm.WochenplanFreigegeben`, `Programm.ZusatzvorstellungGeplant` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `VerkaufVerbuchen` | Command | `auftragsnummer: string`, `anzahlKinokarten: integer`, `betrag: Geldbetrag` |  |  | `Kartenverkauf.KinokartenVerkauft` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `RueckgabeVerbuchen` | Command | `kartennummern: list<string>`, `betrag: Geldbetrag` |  |  | `Kartenverkauf.KinokartenZurueckgegeben` |
| `ProgrammUndVerkaeufeUebernehmen` | system | `AbsetzungVermerken` | Command |  |  |  | `Programm.VorstellungAbgesetzt` |

## Driven Ports

Repositories bieten zusätzlich die Standardoperationen zum Laden und Speichern.

| Port | Art | Operation | Parameter | Ergebnis | Zweck |
|---|---|---|---|---|---|
| `VorstellungsabrechnungRepository` | repository | `findeImZeitraum` | `von: date`, `bis: date` | `list<VorstellungId>` | Bestand von `Vorstellungsabrechnung` |
| `VorstellungsabrechnungRepository` | repository | `findeSeitAbrechnungGeaenderte` |  | `list<VorstellungId>` |  |
| `WochenabrechnungRepository` | repository | `findeZuErstemTag` | `ersterTag: date` | `WochenabrechnungId` | Bestand von `Wochenabrechnung` |
| `WochenabrechnungRepository` | repository | `findeZuVorstellung` | `vorstellungId: VorstellungId` | `list<WochenabrechnungId>` |  |
| `Buchhaltung` | gateway | `einnahmenVerbuchen` | `ersterTag: date`, `positionen: list<Abrechnungsposition>` |  | Externe Buchhaltungssoftware (SAP) (extern: Buchhaltung (SAP)) |
