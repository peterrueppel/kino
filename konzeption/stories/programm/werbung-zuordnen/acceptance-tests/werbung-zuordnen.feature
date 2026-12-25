# language: de
Funktionalität: Werbung zuordnen

  Szenario: Neue Werbung ersetzt die bisherige
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Wenn der Kinomanager dem Film "Pulp Fiction" den Werbespot "Popcorn" mit 10 Minuten zuordnet
    Und der Kinomanager die Filme zur Planung ansieht
    Dann hat der Film "Pulp Fiction" den Werbespot "Popcorn" mit 10 Minuten
    Und der Film "Pulp Fiction" dauert als Filmvorstellung 174 Minuten

  Szenario: Eine geplante Vorstellung behält ihr Ende
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"
    Und der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager dem Film "Pulp Fiction" den Werbespot "Popcorn" mit 10 Minuten zuordnet
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Pulp Fiction" in "Saal 1" von "08.01.2027 20:00" bis "08.01.2027 23:00"
