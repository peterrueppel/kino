# language: de
Funktionalität: Kinokarte bereitstellen

  @nur-fachlich
  Szenario: Eine wiederholte Meldung macht eine entwertete Kinokarte nicht wieder gültig
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Und die Kinokarte ist schon entwertet
    Und die Kinokarte wird noch einmal gemeldet
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteBereitsEntwertet" abgelehnt
