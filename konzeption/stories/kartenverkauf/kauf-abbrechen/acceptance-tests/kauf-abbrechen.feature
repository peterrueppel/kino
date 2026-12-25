# language: de
Funktionalität: Kauf abbrechen

  Szenario: Nach dem Abbruch sind die Plätze wieder frei
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kinobesucher den Kauf abbricht
    Und der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan 15 freie Sitzplätze
