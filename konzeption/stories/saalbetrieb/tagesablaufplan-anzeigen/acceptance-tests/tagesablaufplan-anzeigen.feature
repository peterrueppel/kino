# language: de
Funktionalität: Tagesablaufplan anzeigen

  Szenario: Werbung, Eisverkauf und Film folgen aufeinander
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Wenn der Betriebsmitarbeiter den Tagesablaufplan von "Saal 1" für den "08.01.2027" ansieht
    Dann beginnt im Ablaufplan "Werbung" um "20:00"
    Und beginnt im Ablaufplan "Eisverkauf" um "20:16"
    Und beginnt im Ablaufplan "Pulp Fiction" um "20:26"

  @nur-fachlich
  Szenario: Für den Tag gibt es keinen Tagesablauf
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Wenn der Betriebsmitarbeiter den Tagesablaufplan von "Saal 1" für den "09.01.2027" ansieht
    Dann wird der Vorgang mit "TagesablaufUnbekannt" abgelehnt
