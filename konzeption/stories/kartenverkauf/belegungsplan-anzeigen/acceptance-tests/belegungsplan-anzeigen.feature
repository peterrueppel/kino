# language: de
Funktionalität: Belegungsplan anzeigen

  Szenario: Freie, reservierte und verkaufte Plätze sind unterscheidbar
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Sitzplätze "3/1, 3/2" sind verkauft
    Und die Sitzplätze "2/4" sind reserviert
    Wenn der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan die Sitzplätze "3/1, 3/2" als "VERKAUFT"
    Und zeigt der Belegungsplan die Sitzplätze "2/4" als "RESERVIERT"
    Und zeigt der Belegungsplan 12 freie Sitzplätze

  Szenario: INV-5 Nach 10 Minuten sind reservierte Plätze wieder frei
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Sitzplätze "2/4" sind reserviert
    Und es ist der "04.01.2027 12:10"
    Wenn der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan 15 freie Sitzplätze

  Szenario: Nach Beginn ist die Vorstellung nicht mehr buchbar
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und es ist der "08.01.2027 20:00"
    Wenn der Kinobesucher den Belegungsplan ansieht
    Dann ist die Vorstellung nicht mehr buchbar
