# language: de
Funktionalität: Abgelaufene Reservierungen aufheben

  @nur-fachlich
  Szenario: INV-5 Nur abgelaufene Reservierungen werden entfernt
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Sitzplätze "2/1" sind reserviert
    Und es ist der "04.01.2027 12:05"
    Und die Sitzplätze "2/2" sind reserviert
    Und es ist der "04.01.2027 12:10"
    Wenn das Kino abgelaufene Reservierungen aufhebt
    Dann bleibt 1 Reservierung übrig
