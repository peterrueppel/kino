# Context Map

> Erster Entwurf, mit `/discover` zu bestätigen.

## Kontexte

| Kontext | Klassifikation | Verantwortung |
|---|---|---|
| **Programm** | supporting | Filme, Säle und Vorstellungen planen und einen Spielplan veröffentlichen |
| **Reservierung** | core | Kunden Sitzplätze für Vorstellungen reservieren lassen, ohne Doppelbelegung |

Mögliche spätere Kontexte: *Kasse* (Ticketverkauf, Preise, Zahlung), *Kundenkonto*.

## Beziehungen

| Upstream | Downstream | Muster | Ausgetauschte Events |
|---|---|---|---|
| Programm | Reservierung | Customer–Supplier, Published Language (Events), ACL im Downstream | `VorstellungGeplant`, `VorstellungAbgesetzt` |

```mermaid
flowchart LR
    P["Programm<br/>(supporting)"] -- "VorstellungGeplant<br/>VorstellungAbgesetzt" --> R["Reservierung<br/>(core)"]
    P -. "U: Published Language" .- P
    R -. "D: Anti-Corruption Layer" .- R
```

## Entscheidungen
- *Reservierung* bekommt beim Planen einer Vorstellung eine **Kopie** von Saalplan, Filmtitel und Beginn. Ändert sich ein Saal später, bleiben bestehende Vorstellungen unverändert. Dadurch fragt *Reservierung* zur Laufzeit nie bei *Programm* nach.
- Beide Kontexte nutzen dieselbe `VorstellungId` als Korrelation; das Aggregat in *Reservierung* ist trotzdem ein eigenes Modell.
