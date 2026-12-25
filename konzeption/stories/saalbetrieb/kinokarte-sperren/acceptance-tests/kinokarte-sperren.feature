# language: de
Funktionalität: Kinokarte sperren

  @nur-fachlich
  Szenario: INV-3 Nach der Sperre gibt es keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Wenn die ausgestellte Kinokarte gesperrt wird
    Und der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteGesperrt" abgelehnt
