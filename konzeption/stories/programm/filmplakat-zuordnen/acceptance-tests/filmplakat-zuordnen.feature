# language: de
Funktionalität: Filmplakat zuordnen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist das Filmplakat "https://filmplakate.example/alt.jpg" zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Eine geplante Vorstellung behält ihr Filmplakat
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager dem Film "Pulp Fiction" das Filmplakat "https://filmplakate.example/neu.jpg" zuordnet
    Und der Kinobesucher den Wochenplan zum "08.01.2027" ansieht
    Dann sieht er zum Film "Pulp Fiction" das Filmplakat "https://filmplakate.example/alt.jpg"

  Szenario: Danach geplante Vorstellungen erhalten das neue Filmplakat
    Wenn der Kinomanager dem Film "Pulp Fiction" das Filmplakat "https://filmplakate.example/neu.jpg" zuordnet
    Und der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und der Kinobesucher den Wochenplan zum "08.01.2027" ansieht
    Dann sieht er zum Film "Pulp Fiction" das Filmplakat "https://filmplakate.example/neu.jpg"

  Szenario: Ein Filmplakat wird entfernt
    Wenn der Kinomanager das Filmplakat des Films "Pulp Fiction" entfernt
    Und der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und der Kinobesucher den Wochenplan zum "08.01.2027" ansieht
    Dann sieht er zum Film "Pulp Fiction" kein Filmplakat
