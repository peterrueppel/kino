# language: de
Funktionalität: Sitzplätze reservieren

  @nur-fachlich
  Szenario: Freie Plätze werden reserviert
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Wenn der Kinobesucher die Sitzplätze "2/1, 2/2" reserviert
    Und der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan die Sitzplätze "2/1, 2/2" als "RESERVIERT"

  Szenario: INV-5 Der Kinobesucher erfährt, bis wann reserviert ist
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" ausgewählt
    Wenn der Kinobesucher die ausgewählten Sitzplätze reserviert
    Dann sind sie bis "04.01.2027 12:10" für ihn reserviert

  Szenario: INV-1 Jemand anderes war schneller
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" ausgewählt
    Und die Sitzplätze "2/2" sind reserviert
    Wenn der Kinobesucher die ausgewählten Sitzplätze reserviert
    Dann wird der Vorgang mit "SitzplatzBereitsVergeben" abgelehnt

  @nur-fachlich
  Szenario: INV-5 Eine abgelaufene Reservierung hält den Platz nicht mehr
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Sitzplätze "2/2" sind reserviert
    Und es ist der "04.01.2027 12:10"
    Wenn der Kinobesucher die Sitzplätze "2/2" reserviert
    Und der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan die Sitzplätze "2/2" als "RESERVIERT"

  @nur-fachlich
  Szenario: INV-2 Einen Sitzplatz außerhalb des Saalplans gibt es nicht
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Wenn der Kinobesucher die Sitzplätze "4/1" reserviert
    Dann wird der Vorgang mit "SitzplatzUnbekannt" abgelehnt

  @nur-fachlich
  Szenariogrundriss: INV-3 Eine ungültige Auswahl wird abgelehnt
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Wenn der Kinobesucher die Sitzplätze "<sitzplaetze>" reserviert
    Dann wird der Vorgang mit "UngueltigeAnzahlSitzplaetze" abgelehnt

    Beispiele:
      | sitzplaetze |
      | |
      | 1/1, 1/1 |
      | 1/1, 1/2, 1/3, 1/4, 1/5, 2/1, 2/2, 2/3, 2/4, 2/5, 3/1 |

  @nur-fachlich
  Szenario: INV-4 Nach Beginn wird nicht mehr reserviert
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und es ist der "08.01.2027 20:00"
    Wenn der Kinobesucher die Sitzplätze "2/1" reserviert
    Dann wird der Vorgang mit "VorstellungNichtBuchbar" abgelehnt
