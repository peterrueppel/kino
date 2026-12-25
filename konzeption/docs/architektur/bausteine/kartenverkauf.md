<!-- Erzeugt aus fabric.yaml und konzeption/domain/contexts/ (Skill architecture-docs). Nicht von Hand ändern. -->

# Bausteinsicht Kartenverkauf

Kinokarten verkaufen und zurücknehmen, online und an der Kasse im selben Prozess, ohne dass ein Platz doppelt vergeben wird.

Übergeordnet: [Bausteinsicht Ebene 0](../bausteinsicht-ebene-0.md)

```mermaid
%%{init: {"class": {"hideEmptyMembersBox": true}}}%%
classDiagram
    direction LR
    namespace DrivingPorts {
        class P1["KinokartenKaufen"] {
            <<Driving Port>>
            VorstellungenZumVerkaufAnzeigen() list~VorstellungZumVerkauf~
            VorstellungsauslastungAnzeigen() list~Vorstellungsauslastung~
            BelegungsplanAnzeigen() Belegungsplan
            PlaetzeVorschlagen() list~Sitzplatz~
            SitzplaetzeReservieren() ReservierungAnsicht
            KaufAbschliessen() Auftragsnummer
            KaufAbbrechen()
            KinokartenAnzeigen() list~KinokarteAnsicht~
            KinokartenZurueckgeben()
        }
        class P2["ProgrammUndSaalaenderungenUebernehmen"] {
            <<Driving Port>>
            SaalUebernehmen()
            BestuhlungErgaenzen()
            VorstellungUebernehmen()
            VorstellungSchliessen()
        }
        class P3["ReservierungenUeberwachen"] {
            <<Driving Port>>
            AbgelaufeneReservierungenAufheben()
        }
    }
    namespace Kernklassen {
        class K1["Saal"] {
            <<Aggregate Root>>
            id : SaalId
            bestuhlungen : list~Bestuhlung~
            SaalUebernehmen()
            BestuhlungErgaenzen()
        }
        class K2["Vorstellung"] {
            <<Aggregate Root>>
            id : VorstellungId
            titel : string
            beginn : datetime
            saalplan : Saalplan
            kartenpreis : Geldbetrag
            saalName : string
            altersfreigabe : Altersfreigabe [0..1]
            buchbarkeit : Buchbarkeit
            VorstellungUebernehmen()
            SitzplaetzeReservieren() ReservierungAnsicht
            KaufAbschliessen() Auftragsnummer
            KaufAbbrechen()
            AbgelaufeneReservierungenAufheben()
            KinokartenZurueckgeben()
            VorstellungSchliessen()
        }
        class E1["Reservierung"] {
            <<Entity>>
            id : ReservierungId
            sitzplaetze : list~Sitzplatz~
            gueltigBis : datetime
        }
        class E2["Kauf"] {
            <<Entity>>
            id : Auftragsnummer
            vertriebsweg : Vertriebsweg
            zahlungsart : Zahlungsart
            email : EMail [0..1]
            gesamtpreis : Geldbetrag
            verkauftAm : datetime
        }
        class E3["Kinokarte"] {
            <<Entity>>
            id : Kartennummer
            auftragsnummer : Auftragsnummer
            sitzplatz : Sitzplatz
            preis : Geldbetrag
            status : Kartenstatus
        }
        class V4["Sitzplatz"] {
            <<Value Object>>
            reihe : string
            nummer : integer
        }
        class V6["Reihe"] {
            <<Value Object>>
            bezeichnung : string
            anzahlPlaetze : integer
        }
        class V2["Saalplan"] {
            <<Value Object>>
            reihen : list~Reihe~
        }
        class V1["Bestuhlung"] {
            <<Value Object>>
            gueltigAb : date
            saalplan : Saalplan
        }
        class V3["Geldbetrag"] {
            <<Value Object>>
            betrag : decimal
            waehrung : string
        }
        class V5["EMail"] {
            <<Value Object>>
            adresse : string
        }
        class S1["Saalplanauswahl"] {
            <<Domain Service>>
        }
    }
    namespace DrivenPorts {
        class D1["SaalRepository"] {
            <<Driven Port, repository>>
        }
        class D2["VorstellungRepository"] {
            <<Driven Port, repository>>
            findeZuAuftragsnummer() VorstellungId
            findeAmTag() list~VorstellungId~
            findeMitAbgelaufenenReservierungen() list~VorstellungId~
        }
        class D3["Bezahlsystem"] {
            <<Driven Port, gateway>>
            bezahlen() boolean
            erstatten()
        }
        class D4["Kinobesucherbenachrichtigung"] {
            <<Driven Port, gateway>>
            kinokartenSenden()
            absetzungMitteilen()
        }
        class D5["VerkaufsEreignisse"] {
            <<Driven Port, publisher>>
        }
    }
    K1 *-- "*" V1
    K2 *-- V2
    K2 *-- V3
    K2 *-- E1
    E1 *-- "*" V4
    K2 *-- E2
    E2 *-- V5
    E2 *-- V3
    K2 *-- E3
    E3 *-- V4
    E3 *-- V3
    V2 *-- "*" V6
    V1 *-- V2
    K2 ..> S1
    P1 ..> K2
    P2 ..> K1
    P2 ..> K2
    P3 ..> K2
    K1 <.. D1
    K2 <.. D2
```

Ausgefüllte Raute: Bestandteil. Gestrichelter Pfeil: nutzt oder verweist über die Identity. Parameter und Fehler der Operationen sowie Value Objects, die nur in Events oder Ports vorkommen, stehen in den Tabellen.

## Kernklassen

| Klasse | Art | Beschreibung |
|---|---|---|
| `Saal` | Aggregate Root | Eigene Kopie der Bestuhlungen eines Saals, Quelle für den Saalplan neuer Vorstellungen. |
| `Vorstellung` | Aggregate Root | Buchbare Vorstellung mit laufenden Reservierungen, Käufen und Kinokarten. Alles gehört in ein Aggregat, weil "ein Sitzplatz ist nur einmal vergeben" sofort und gemeinsam konsistent sein muss. |
| `Reservierung` | Entity in `Vorstellung` | Hält Plätze während eines laufenden Kaufs. Endet mit Abschluss, Abbruch oder Ablauf und wird dann entfernt. |
| `Kauf` | Entity in `Vorstellung` |  |
| `Kinokarte` | Entity in `Vorstellung` | Digital. Ihre Kartennummer steht maschinenlesbar darauf (z. B. als QR-Code) und ist nicht erratbar. |
| `Sitzplatz` | Value Object |  |
| `Reihe` | Value Object |  |
| `Saalplan` | Value Object | Reihen von vorne nach hinten |
| `Bestuhlung` | Value Object |  |
| `Geldbetrag` | Value Object |  |
| `EMail` | Value Object |  |
| `VerkaufteKinokarte` | Value Object (nur in Events oder Ports) | Published Language: eine verkaufte Kinokarte, wie andere Kontexte sie erhalten |
| `Saalplanauswahl` | Domain Service | Bestimmt aus den Bestuhlungen des Saals den Saalplan, der am Tag der Vorstellung gilt. |

## Aufzählungen

| Name | Werte |
|---|---|
| `Altersfreigabe` | `FSK0`, `FSK6`, `FSK12`, `FSK16`, `FSK18` |
| `Buchbarkeit` | `OFFEN`, `GESCHLOSSEN` |
| `PlatzStatus` | `FREI`, `RESERVIERT`, `VERKAUFT` |
| `Vertriebsweg` | `ONLINE`, `KASSE` |
| `Zahlungsart` | `UNBAR`, `BAR` |
| `Kartenstatus` | `GUELTIG`, `ZURUECKGEGEBEN` |

## Driving Ports

| Port | Akteur | Operation | Art | Parameter | Ergebnis | Fehler | ausgelöst durch |
|---|---|---|---|---|---|---|---|
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `VorstellungenZumVerkaufAnzeigen` | Query | `tag: date` | `list<VorstellungZumVerkauf>` |  |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `VorstellungsauslastungAnzeigen` | Query | `ersterTag: date` | `list<Vorstellungsauslastung>` |  |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `BelegungsplanAnzeigen` | Query | `vorstellungId: VorstellungId` | `Belegungsplan` | `VorstellungUnbekannt` |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `PlaetzeVorschlagen` | Query | `vorstellungId: VorstellungId`, `anzahl: integer` | `list<Sitzplatz>` | `VorstellungUnbekannt` |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `SitzplaetzeReservieren` | Command | `sitzplaetze: list<Sitzplatz>` | `ReservierungAnsicht` | `SitzplatzBereitsVergeben`, `SitzplatzUnbekannt`, `UngueltigeAnzahlSitzplaetze`, `VorstellungNichtBuchbar` |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `KaufAbschliessen` | Command | `reservierungId: ReservierungId`, `vertriebsweg: Vertriebsweg`, `zahlungsart: Zahlungsart`, `email: EMail (optional)` | `Auftragsnummer` | `ReservierungAbgelaufen`, `VorstellungNichtBuchbar`, `BarzahlungNurAnDerKasse`, `EMailFehlt`, `ZahlungAbgelehnt` |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `KaufAbbrechen` | Command | `reservierungId: ReservierungId` |  |  |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `KinokartenAnzeigen` | Query | `auftragsnummer: Auftragsnummer` | `list<KinokarteAnsicht>` | `AuftragUnbekannt` |  |
| `KinokartenKaufen` | Kinobesucher, Kassenmitarbeiter | `KinokartenZurueckgeben` | Command | `auftragsnummer: Auftragsnummer`, `kartennummern: list<Kartennummer>`, `vertriebsweg: Vertriebsweg` |  | `AuftragUnbekannt`, `KinokarteNichtGueltig`, `RueckgabefristAbgelaufen`, `BarerstattungNurAnDerKasse` |  |
| `ProgrammUndSaalaenderungenUebernehmen` | system | `SaalUebernehmen` | Command | `saalId: SaalId`, `bestuhlung: Bestuhlung` |  |  | `Saalverwaltung.SaalEingerichtet` |
| `ProgrammUndSaalaenderungenUebernehmen` | system | `BestuhlungErgaenzen` | Command | `bestuhlung: Bestuhlung` |  |  | `Saalverwaltung.SaalUmgebaut` |
| `ProgrammUndSaalaenderungenUebernehmen` | system | `VorstellungUebernehmen` | Command | `vorstellungId: VorstellungId`, `titel: string`, `beginn: datetime`, `saalId: SaalId`, `kartenpreis: Geldbetrag`, `saalName: string`, `altersfreigabe: Altersfreigabe (optional)` |  | `SaalUnbekannt` | `Programm.WochenplanFreigegeben`, `Programm.ZusatzvorstellungGeplant` |
| `ProgrammUndSaalaenderungenUebernehmen` | system | `VorstellungSchliessen` | Command |  |  |  | `Programm.VorstellungAbgesetzt` |
| `ReservierungenUeberwachen` | system | `AbgelaufeneReservierungenAufheben` | Command |  |  |  |  |

## Driven Ports

Repositories bieten zusätzlich die Standardoperationen zum Laden und Speichern.

| Port | Art | Operation | Parameter | Ergebnis | Zweck |
|---|---|---|---|---|---|
| `SaalRepository` | repository |  |  |  | Bestand von `Saal` |
| `VorstellungRepository` | repository | `findeZuAuftragsnummer` | `auftragsnummer: Auftragsnummer` | `VorstellungId` | Bestand von `Vorstellung` |
| `VorstellungRepository` | repository | `findeAmTag` | `tag: date` | `list<VorstellungId>` |  |
| `VorstellungRepository` | repository | `findeMitAbgelaufenenReservierungen` | `zeitpunkt: datetime` | `list<VorstellungId>` |  |
| `Bezahlsystem` | gateway | `bezahlen` | `betrag: Geldbetrag` | `boolean` | Externes Bezahlsystem für unbare Zahlungen (extern: Bezahlsystem) |
| `Bezahlsystem` | gateway | `erstatten` | `auftragsnummer: Auftragsnummer`, `betrag: Geldbetrag` |  |  |
| `Kinobesucherbenachrichtigung` | gateway | `kinokartenSenden` | `email: EMail`, `auftragsnummer: Auftragsnummer`, `kinokarten: list<KinokarteAnsicht>` |  | Nachrichten per E-Mail an Kinobesucher (extern: E-Mail-Versand) |
| `Kinobesucherbenachrichtigung` | gateway | `absetzungMitteilen` | `email: EMail`, `auftragsnummer: Auftragsnummer`, `titel: string`, `beginn: datetime` |  |  |
| `VerkaufsEreignisse` | publisher |  |  |  | Veröffentlicht: `KinokartenVerkauft`, `KinokartenZurueckgegeben` |
