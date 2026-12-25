# language: de
Funktionalität: Verkauf verbuchen

  @nur-fachlich
  Szenario: INV-1 Derselbe Kauf zählt nur einmal
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Wenn der Kauf "K1" mit 2 Kinokarten zu "11.00" Euro zweimal gemeldet wird
    Und der Kinomanager die Auslastung vom "08.01.2027" bis "08.01.2027" ansieht
    Dann hat "Pulp Fiction" 2 verkaufte Kinokarten, "22.00" Euro Einnahmen und "13.3" Prozent Auslastung
