# language: de
Funktionalität: Gesamtablaufplan anzeigen

  Szenario: Alle Säle eines Tages
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Und im Ablauf von "Saal 2" steht das Konzert "Jazzabend" am "08.01.2027 19:00" mit 120 Minuten
    Wenn der Betriebsmitarbeiter den Gesamtablaufplan für den "08.01.2027" ansieht
    Dann zeigt der Gesamtablaufplan die Säle "Saal 1, Saal 2"
    Und ist "Jazzabend" als Sonderveranstaltung markiert

  Szenario: Ein Tag ohne Vorstellungen
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Wenn der Betriebsmitarbeiter den Gesamtablaufplan für den "09.01.2027" ansieht
    Dann zeigt der Gesamtablaufplan die Säle ""
