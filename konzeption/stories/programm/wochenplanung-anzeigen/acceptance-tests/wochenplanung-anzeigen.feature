# language: de
Funktionalität: Wochenplanung anzeigen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Geschlossene Veranstaltungen sind in der Planung sichtbar
    Angenommen eine Schulveranstaltung mit dem Film "Pulp Fiction" ist am "08.01.2027 10:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "07.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager die Wochenplanung zum "09.01.2027" ansieht
    Dann sieht er in der Wochenplanung 2 Vorstellungen

  Szenario: Ohne Wochenplan ist die Planung unbekannt
    Wenn der Kinomanager die Wochenplanung zum "20.01.2027" ansieht
    Dann wird der Vorgang mit "WochenplanUnbekannt" abgelehnt
