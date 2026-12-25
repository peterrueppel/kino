# language: de
Funktionalität: Wochenplan anzeigen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Nur öffentliche Vorstellungen sind sichtbar
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und eine Schulveranstaltung mit dem Film "Pulp Fiction" ist am "08.01.2027 10:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinobesucher den Wochenplan zum "09.01.2027" ansieht
    Dann sieht er im öffentlichen Wochenplan 1 Vorstellungen

  Szenario: Ein Entwurf ist unbekannt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinobesucher den Wochenplan zum "09.01.2027" ansieht
    Dann wird der Vorgang mit "WochenplanUnbekannt" abgelehnt

  Szenario: Kinobesucher sehen das Filmplakat
    Angenommen dem Film "Pulp Fiction" ist das Filmplakat "https://filmplakate.example/pulp-fiction.jpg" zugeordnet
    Und der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "09.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinobesucher den Wochenplan zum "09.01.2027" ansieht
    Dann sieht er zum Film "Pulp Fiction" das Filmplakat "https://filmplakate.example/pulp-fiction.jpg"

  Szenario: Ein Film ohne Filmplakat
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinobesucher den Wochenplan zum "09.01.2027" ansieht
    Dann sieht er zum Film "Pulp Fiction" kein Filmplakat

  Szenario: Begonnene Vorstellungen fehlen
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "09.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und es ist der "08.01.2027 20:00"
    Wenn der Kinobesucher den Wochenplan zum "08.01.2027" ansieht
    Dann sieht er im öffentlichen Wochenplan 1 Vorstellungen
