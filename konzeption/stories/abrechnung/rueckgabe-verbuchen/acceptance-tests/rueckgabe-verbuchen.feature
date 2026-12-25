# language: de
Funktionalität: Rückgabe verbuchen

  @nur-fachlich
  Szenario: INV-2 Dieselbe Rückgabe zählt nur einmal
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 3 Kinokarten zu "11.00" Euro verkauft
    Wenn die Rückgabe einer Kinokarte zu "11.00" Euro zweimal gemeldet wird
    Und der Kinomanager die Auslastung vom "08.01.2027" bis "08.01.2027" ansieht
    Dann hat "Pulp Fiction" 2 verkaufte Kinokarten, "22.00" Euro Einnahmen und "13.3" Prozent Auslastung
