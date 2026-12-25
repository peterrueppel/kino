# language: de
Funktionalität: Absetzung vermerken

  @nur-fachlich
  Szenario: Eine abgesetzte Vorstellung ohne verkaufte Kinokarten erscheint mit 0
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Wenn "Pulp Fiction" als abgesetzt gemeldet wird
    Und der Kinomanager die Auslastung vom "07.01.2027" bis "13.01.2027" ansieht
    Dann hat "Pulp Fiction" 0 verkaufte Kinokarten, "0.00" Euro Einnahmen und "0.0" Prozent Auslastung

  @nur-fachlich
  Szenario: Bis alle Kinokarten erstattet sind, zählen sie weiter
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 1 Kinokarten zu "11.00" Euro verkauft
    Wenn "Pulp Fiction" als abgesetzt gemeldet wird
    Und der Kinomanager die Auslastung vom "07.01.2027" bis "13.01.2027" ansieht
    Dann hat "Pulp Fiction" 1 verkaufte Kinokarten, "11.00" Euro Einnahmen und "6.7" Prozent Auslastung
