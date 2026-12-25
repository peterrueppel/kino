# language: de
Funktionalität: Vorstellung ergänzen

  @nur-fachlich
  Szenario: Die Zusatzvorstellung ergänzt einen vorhandenen Tagesablauf
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Wenn die Zusatzvorstellung "Matinee" am "08.01.2027 11:00" mit 90 Minuten in "Saal 1" gemeldet wird
    Dann hat der Tagesablauf von "Saal 1" am "08.01.2027" 4 Ablaufpunkte

  @nur-fachlich
  Szenario: Der Tagesablauf entsteht mit der Zusatzvorstellung
    Wenn die Zusatzvorstellung "Matinee" am "08.01.2027 11:00" mit 90 Minuten in "Saal 1" gemeldet wird
    Dann hat der Tagesablauf von "Saal 1" am "08.01.2027" 1 Ablaufpunkte
