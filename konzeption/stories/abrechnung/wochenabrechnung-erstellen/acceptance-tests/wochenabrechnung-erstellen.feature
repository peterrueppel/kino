# language: de
Funktionalität: Wochenabrechnung erstellen

  Szenario: Eine beendete Kinowoche wird abgerechnet
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 2 Kinokarten zu "11.00" Euro verkauft
    Und es ist der "14.01.2027 09:00"
    Wenn der Kinoadmin die Kinowoche ab "07.01.2027" abrechnet
    Dann ist die Kinowoche ab "07.01.2027" abgerechnet

  @nur-fachlich
  Szenario: Die Buchhaltung erhält die Einnahmen
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 2 Kinokarten zu "11.00" Euro verkauft
    Und es ist der "14.01.2027 09:00"
    Wenn der Kinoadmin die Kinowoche ab "07.01.2027" abrechnet
    Dann erhält die Buchhaltung für "Pulp Fiction" 2 Kinokarten und "22.00" Euro

  Szenario: INV-1 Eine laufende Kinowoche wird nicht abgerechnet
    Angenommen es ist der "13.01.2027 23:59"
    Wenn der Kinoadmin die Kinowoche ab "07.01.2027" abrechnet
    Dann wird der Vorgang mit "KinowocheNichtBeendet" abgelehnt

  Szenario: INV-1 Eine Kinowoche wird nicht zweimal abgerechnet
    Angenommen es ist der "14.01.2027 09:00"
    Und die Kinowoche ab "07.01.2027" ist schon abgerechnet
    Wenn der Kinoadmin die Kinowoche ab "07.01.2027" abrechnet
    Dann wird der Vorgang mit "KinowocheBereitsAbgerechnet" abgelehnt

  Szenario: INV-2 Eine Kinowoche beginnt am Donnerstag
    Angenommen es ist der "14.01.2027 09:00"
    Wenn der Kinoadmin die Kinowoche ab "06.01.2027" abrechnet
    Dann wird der Vorgang mit "KinowocheBeginntNichtAmDonnerstag" abgelehnt

  @nur-fachlich
  Szenario: Eine abgesetzte Vorstellung ohne verkaufte Kinokarten steht mit 0 in der Wochenabrechnung
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und "Pulp Fiction" ist abgesetzt
    Und es ist der "14.01.2027 09:00"
    Wenn der Kinoadmin die Kinowoche ab "07.01.2027" abrechnet
    Dann erhält die Buchhaltung für "Pulp Fiction" 0 Kinokarten und "0.00" Euro

  @nur-fachlich
  Szenario: INV-3 Eine Rückgabe nach der Wochenabrechnung zieht die nächste ab
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 2 Kinokarten zu "11.00" Euro verkauft
    Und es ist der "21.01.2027 09:00"
    Und die Kinowoche ab "07.01.2027" ist schon abgerechnet
    Und danach wird 1 Kinokarte für "Pulp Fiction" zu "11.00" Euro zurückgegeben
    Wenn der Kinoadmin die Kinowoche ab "14.01.2027" abrechnet
    Dann erhält die Buchhaltung für "Pulp Fiction" -1 Kinokarten und "-11.00" Euro

  @nur-fachlich
  Szenario: INV-3 Dieselbe Rückgabe wird nur einmal abgezogen
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 2 Kinokarten zu "11.00" Euro verkauft
    Und es ist der "28.01.2027 09:00"
    Und die Kinowoche ab "07.01.2027" ist schon abgerechnet
    Und danach wird 1 Kinokarte für "Pulp Fiction" zu "11.00" Euro zurückgegeben
    Und die Kinowoche ab "14.01.2027" ist schon abgerechnet
    Wenn der Kinoadmin die Kinowoche ab "21.01.2027" abrechnet
    Dann erhält die Buchhaltung keine Einnahmen
