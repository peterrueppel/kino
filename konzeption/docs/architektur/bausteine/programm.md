<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Programm

Wochenplan aus Filmen, Sälen, Verleihvorgaben und Buchungsplänen erstellen, Kartenpreise festlegen und den Plan freigeben.

Übergeordnet: [Bausteinsicht Ebene 0](../bausteinsicht-ebene-0.md)

```mermaid
%%{init: {"class": {"hideEmptyMembersBox": true}}}%%
classDiagram
    direction LR
    namespace DrivingPorts {
        class P1["WochenplanErstellen"] {
            <<Driving Port>>
            FilmAnlegen()
            FilmKorrigieren()
            VerleihvorgabeErfassen()
            WerbungZuordnen()
            FilmplakatZuordnen()
            WochenplanAnlegen()
            VorstellungPlanen() VorstellungId
            VorstellungEntfernen()
            WochenplanFreigeben()
            VorstellungAbsetzen()
            ZusatzvorstellungPlanen() VorstellungId
            WochenplanungAnzeigen() PlanungsAnsicht
            FilmeZurPlanungAnzeigen() list~FilmAuswahl~
            SaeleZurPlanungAnzeigen() list~SaalAuswahl~
        }
        class P2["WochenplanAnsehen"] {
            <<Driving Port>>
            WochenplanAnzeigen() WochenplanAnsicht
        }
        class P3["SaalaenderungenUebernehmen"] {
            <<Driving Port>>
            SaalUebernehmen()
            SaalgroesseAnpassen()
            VorstellungenWegenUmbauAbsetzen()
        }
    }
    namespace Kernklassen {
        class K1["Film"] {
            <<Aggregate Root>>
            id : FilmId
            titel : string
            laufzeit : duration
            altersfreigabe : Altersfreigabe
            verleihvorgaben : list~text~
            werbung : list~Werbespot~
            filmplakat : Filmplakat [0..1]
            FilmAnlegen()
            FilmKorrigieren()
            VerleihvorgabeErfassen()
            WerbungZuordnen()
            FilmplakatZuordnen()
        }
        class K2["Saal"] {
            <<Aggregate Root>>
            id : SaalId
            name : string
            groessen : list~Saalgroesse~
            SaalUebernehmen()
            SaalgroesseAnpassen()
        }
        class K3["Wochenplan"] {
            <<Aggregate Root>>
            id : WochenplanId
            ersterTag : date
            status : WochenplanStatus
            WochenplanAnlegen()
            VorstellungPlanen() VorstellungId
            VorstellungEntfernen()
            WochenplanFreigeben()
            VorstellungAbsetzen()
            VorstellungenWegenUmbauAbsetzen()
            ZusatzvorstellungPlanen() VorstellungId
        }
        class E1["Vorstellung"] {
            <<Entity>>
            id : VorstellungId
            art : Veranstaltungsart
            filmId : FilmId [0..1]
            titel : string
            altersfreigabe : Altersfreigabe [0..1]
            filmplakat : Filmplakat [0..1]
            werbung : list~Werbespot~
            eisverkauf : duration [0..1]
            saalId : SaalId
            saalgroesse : Saalgroesse [0..1]
            beginn : datetime
            ende : datetime
            kartenpreis : Geldbetrag [0..1]
            zusatzvorstellung : boolean
            absetzungsgrund : Absetzungsgrund [0..1]
        }
        class V1["Werbespot"] {
            <<Value Object>>
            titel : string
            dauer : duration
        }
        class V2["Filmplakat"] {
            <<Value Object>>
            adresse : string
        }
        class V4["Geldbetrag"] {
            <<Value Object>>
            betrag : decimal
            waehrung : string
        }
        class V3["Saalgroesse"] {
            <<Value Object>>
            gueltigAb : date
            platzanzahl : integer
        }
        class S1["Vorstellungsplanung"] {
            <<Domain Service>>
        }
        class S2["Wochenplanabgrenzung"] {
            <<Domain Service>>
        }
        class S3["Planveroeffentlichung"] {
            <<Domain Service>>
        }
    }
    namespace DrivenPorts {
        class D1["FilmRepository"] {
            <<Driven Port, repository>>
            findeAlle() list~FilmId~
        }
        class D2["SaalRepository"] {
            <<Driven Port, repository>>
            findeAlle() list~SaalId~
        }
        class D3["WochenplanRepository"] {
            <<Driven Port, repository>>
            findeZuTag() WochenplanId
            findeErstenTag() date
            findeFreigegebeneAb() list~WochenplanId~
        }
        class D4["WochenplanVerteiler"] {
            <<Driven Port, gateway>>
            uebermitteln()
        }
        class D5["ProgrammEreignisse"] {
            <<Driven Port, publisher>>
        }
    }
    K1 *-- "*" V1
    K1 *-- V2
    K2 *-- "*" V3
    K3 *-- E1
    E1 ..> K1 : FilmId
    E1 *-- V2
    E1 *-- "*" V1
    E1 ..> K2 : SaalId
    E1 *-- V3
    E1 *-- V4
    K3 ..> S1
    K3 ..> S2
    K3 ..> S3
    P1 ..> K1
    P1 ..> K3
    P3 ..> K2
    P3 ..> K3
    K1 <.. D1
    K2 <.. D2
    K3 <.. D3
```

Ausgefüllte Raute: Bestandteil. Gestrichelter Pfeil: nutzt oder verweist über die Identity. Parameter und Fehler der Operationen sowie Value Objects, die nur in Events oder Ports vorkommen, stehen in den Tabellen.

## Kernklassen

| Klasse | Art | Beschreibung |
|---|---|---|
| `Film` | Aggregate Root |  |
| `Saal` | Aggregate Root | Eigene Sicht auf einen Saal. Für die Planung zählen nur Name und Größe. |
| `Wochenplan` | Aggregate Root | Alle Vorstellungen einer Kinowoche. Sie gehören ins Aggregat, weil sie gemeinsam freigegeben werden und sich in einem Saal nicht überschneiden dürfen. Eine Kinowoche umfasst sieben Kalendertage von Donnerstag bis Mittwoch. Tage richten sich nach der Ortszeit des Kinos. |
| `Vorstellung` | Entity in `Wochenplan` | Titel, Altersfreigabe, Filmplakat, Werbung, Eisverkauf und Ende werden beim Planen festgehalten. Spätere Änderungen am Film wirken nicht zurück. |
| `Werbespot` | Value Object |  |
| `Filmplakat` | Value Object | Bild, mit dem ein Film beworben wird. Festgehalten wird nur, wo es im Internet liegt, nicht das Bild selbst |
| `Geldbetrag` | Value Object |  |
| `Saalgroesse` | Value Object | Anzahl der Plätze eines Saals, gültig ab einem Tag. |
| `FreigegebeneVorstellung` | Value Object (nur in Events oder Ports) | Published Language: eine Vorstellung, wie andere Kontexte sie erhalten |
| `Vorstellungsplanung` | Domain Service | Bestimmt aus Art, Film und Saal, was eine Vorstellung festhält: bei einem Film Titel, Altersfreigabe und Filmplakat, bei einer FILMVORSTELLUNG auch Werbung und Eisverkauf, und das Ende nach INV-11. Ohne Film ergibt sich das Ende aus der angegebenen Dauer. Meldet FilmUnbekannt, SaalUnbekannt und SaalAmTagNichtVerfuegbar (am Tag des Beginns gilt noch keine Saalgroesse). Alle übrigen Regeln prüft der Wochenplan selbst. |
| `Wochenplanabgrenzung` | Domain Service | Regeln zwischen Wochenplänen: Je erstem Tag gibt es höchstens einen Wochenplan (WochenplanExistiertBereits). Vorstellungen am Rand der Woche überschneiden sich nicht mit nicht abgesetzten Vorstellungen der vorigen und der folgenden Woche im selben Saal, gleich in welchem Status deren Plan ist; es gilt dieselbe Belegung wie in INV-1 (SaalBelegt). |
| `Planveroeffentlichung` | Domain Service | Stellt eine Vorstellung für die Veröffentlichung als FreigegebeneVorstellung zusammen, bei der Freigabe alle der Woche, sonst die Zusatzvorstellung. Name und Platzanzahl kommen aus dem Saal, es zählt die Saalgroesse am Tag des Beginns. Die Vorstellung hält sie fest (INV-10). Alles andere steht in der Vorstellung. |

## Aufzählungen

| Name | Werte |
|---|---|
| `Altersfreigabe` | `FSK0`, `FSK6`, `FSK12`, `FSK16`, `FSK18` |
| `Veranstaltungsart` | `FILMVORSTELLUNG`, `KONZERT`, `SCHULVERANSTALTUNG`, `PRESSEVERANSTALTUNG`, `FIRMENVERANSTALTUNG` |
| `WochenplanStatus` | `ENTWURF`, `FREIGEGEBEN` |
| `Absetzungsgrund` | `KINOMANAGER`, `SAALUMBAU` |

## Driving Ports

| Port | Akteur | Operation | Art | Parameter | Ergebnis | Fehler | ausgelöst durch |
|---|---|---|---|---|---|---|---|
| `WochenplanErstellen` | Kinomanager | `FilmAnlegen` | Command | `titel: string`, `laufzeit: duration`, `altersfreigabe: Altersfreigabe` |  | `UngueltigeLaufzeit`, `FilmtitelFehlt` |  |
| `WochenplanErstellen` | Kinomanager | `FilmKorrigieren` | Command | `titel: string`, `laufzeit: duration`, `altersfreigabe: Altersfreigabe` |  | `UngueltigeLaufzeit`, `FilmtitelFehlt` |  |
| `WochenplanErstellen` | Kinomanager | `VerleihvorgabeErfassen` | Command | `vorgabe: text` |  |  |  |
| `WochenplanErstellen` | Kinomanager | `WerbungZuordnen` | Command | `werbung: list<Werbespot>` |  |  |  |
| `WochenplanErstellen` | Kinomanager | `FilmplakatZuordnen` | Command | `filmplakat: Filmplakat (optional)` |  |  |  |
| `WochenplanErstellen` | Kinomanager | `WochenplanAnlegen` | Command | `ersterTag: date` |  | `KinowocheBeginntNichtAmDonnerstag`, `WochenplanExistiertBereits` |  |
| `WochenplanErstellen` | Kinomanager | `VorstellungPlanen` | Command | `art: Veranstaltungsart`, `saalId: SaalId`, `beginn: datetime`, `filmId: FilmId (optional)`, `titel: string (optional)`, `dauer: duration (optional)`, `kartenpreis: Geldbetrag (optional)` | `VorstellungId` | `WochenplanBereitsFreigegeben`, `FilmOderTitelFehlt`, `FilmUndTitelAngegeben`, `FilmUnbekannt`, `SaalUnbekannt`, `SaalAmTagNichtVerfuegbar`, `BeginnAusserhalbDerKinowoche`, `UngueltigeDauer`, `KartenpreisFehlt`, `KartenpreisUnzulaessig`, `SaalBelegt` |  |
| `WochenplanErstellen` | Kinomanager | `VorstellungEntfernen` | Command | `vorstellungId: VorstellungId` |  | `VorstellungUnbekannt`, `WochenplanBereitsFreigegeben` |  |
| `WochenplanErstellen` | Kinomanager | `WochenplanFreigeben` | Command |  |  | `WochenplanBereitsFreigegeben`, `WochenplanLeer`, `SaalBelegt` |  |
| `WochenplanErstellen` | Kinomanager | `VorstellungAbsetzen` | Command | `vorstellungId: VorstellungId` |  | `VorstellungUnbekannt`, `VorstellungBereitsAbgesetzt`, `VorstellungBereitsBegonnen`, `WochenplanNichtFreigegeben` |  |
| `WochenplanErstellen` | Kinomanager | `ZusatzvorstellungPlanen` | Command | `art: Veranstaltungsart`, `saalId: SaalId`, `beginn: datetime`, `filmId: FilmId (optional)`, `titel: string (optional)`, `dauer: duration (optional)`, `kartenpreis: Geldbetrag (optional)` | `VorstellungId` | `WochenplanNichtFreigegeben`, `KeinErsatzMoeglich`, `FilmOderTitelFehlt`, `FilmUndTitelAngegeben`, `FilmUnbekannt`, `SaalUnbekannt`, `SaalAmTagNichtVerfuegbar`, `BeginnAusserhalbDerKinowoche`, `BeginnNichtInDerZukunft`, `UngueltigeDauer`, `KartenpreisFehlt`, `KartenpreisUnzulaessig`, `SaalBelegt` |  |
| `WochenplanErstellen` | Kinomanager | `WochenplanungAnzeigen` | Query | `tag: date` | `PlanungsAnsicht` | `WochenplanUnbekannt` |  |
| `WochenplanErstellen` | Kinomanager | `FilmeZurPlanungAnzeigen` | Query |  | `list<FilmAuswahl>` |  |  |
| `WochenplanErstellen` | Kinomanager | `SaeleZurPlanungAnzeigen` | Query | `tag: date` | `list<SaalAuswahl>` |  |  |
| `WochenplanAnsehen` | Kinobesucher | `WochenplanAnzeigen` | Query | `tag: date` | `WochenplanAnsicht` | `WochenplanUnbekannt` |  |
| `SaalaenderungenUebernehmen` | system | `SaalUebernehmen` | Command | `saalId: SaalId`, `name: string`, `groesse: Saalgroesse` |  |  | `Saalverwaltung.SaalEingerichtet` |
| `SaalaenderungenUebernehmen` | system | `SaalgroesseAnpassen` | Command | `groesse: Saalgroesse` |  |  | `Saalverwaltung.SaalUmgebaut` |
| `SaalaenderungenUebernehmen` | system | `VorstellungenWegenUmbauAbsetzen` | Command | `saalId: SaalId`, `umbauAb: date` |  |  | `Saalverwaltung.SaalUmgebaut` |

## Driven Ports

Repositories bieten zusätzlich die Standardoperationen zum Laden und Speichern.

| Port | Art | Operation | Parameter | Ergebnis | Zweck |
|---|---|---|---|---|---|
| `FilmRepository` | repository | `findeAlle` |  | `list<FilmId>` | Bestand von `Film` |
| `SaalRepository` | repository | `findeAlle` |  | `list<SaalId>` | Bestand von `Saal` |
| `WochenplanRepository` | repository | `findeZuTag` | `tag: date` | `WochenplanId` | Bestand von `Wochenplan` |
| `WochenplanRepository` | repository | `findeErstenTag` | `wochenplanId: WochenplanId` | `date` |  |
| `WochenplanRepository` | repository | `findeFreigegebeneAb` | `tag: date` | `list<WochenplanId>` |  |
| `WochenplanVerteiler` | gateway | `uebermitteln` | `wochenplan: WochenplanAnsicht` |  | Übermittelt den freigegebenen Wochenplan an externe Werbung und Presse, als Folge von WochenplanFreigegeben. Ein Fehlschlag macht die Freigabe nicht rückgängig. (extern: Externe Werbung, Presse) |
| `ProgrammEreignisse` | publisher |  |  |  | Veröffentlicht: `WochenplanFreigegeben`, `VorstellungAbgesetzt`, `ZusatzvorstellungGeplant` |
