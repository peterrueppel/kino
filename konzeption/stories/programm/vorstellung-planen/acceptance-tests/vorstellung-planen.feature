# language: de
Funktionalität: Vorstellung planen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: INV-11 Eine Filmvorstellung dauert Werbung, Eisverkauf und Laufzeit
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "08.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Pulp Fiction" in "Saal 1" von "08.01.2027 20:00" bis "08.01.2027 23:00"

  Szenario: INV-11 Eine Schulveranstaltung dauert nur die Laufzeit
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" eine Schulveranstaltung mit dem Film "Pulp Fiction" am "08.01.2027 10:00" in "Saal 1" plant
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Pulp Fiction" in "Saal 1" von "08.01.2027 10:00" bis "08.01.2027 12:34"

  Szenario: INV-6 Ein Konzert mit eigenem Titel
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" das Konzert "Jazz-Abend" mit 120 Minuten am "08.01.2027 19:00" in "Saal 1" für "25,00" Euro plant
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Jazz-Abend" in "Saal 1" von "08.01.2027 19:00" bis "08.01.2027 21:00"

  Szenario: INV-1 Die nächste Vorstellung beginnt direkt nach der Reinigungspause
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" das Konzert "Jazz-Abend" mit 60 Minuten am "08.01.2027 23:20" in "Saal 1" für "25,00" Euro plant
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Jazz-Abend" in "Saal 1" von "08.01.2027 23:20" bis "09.01.2027 00:20"

  Szenario: INV-1 Eine Vorstellung in der Reinigungspause wird abgelehnt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" das Konzert "Jazz-Abend" mit 60 Minuten am "08.01.2027 23:19" in "Saal 1" für "25,00" Euro plant
    Dann wird der Vorgang mit "SaalBelegt" abgelehnt

  Szenario: INV-1 Eine Überschneidung mit der vorigen Kinowoche wird abgelehnt
    Angenommen der Film "Pulp Fiction" ist am "13.01.2027 23:00" in "Saal 1" geplant
    Und es gibt den Wochenplan ab "14.01.2027"
    Wenn der Kinomanager im Wochenplan ab "14.01.2027" das Konzert "Jazz-Abend" mit 60 Minuten am "14.01.2027 02:10" in "Saal 1" für "25,00" Euro plant
    Dann wird der Vorgang mit "SaalBelegt" abgelehnt

  Szenariogrundriss: INV-2 Ein Beginn außerhalb der Kinowoche wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "<beginn>" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "BeginnAusserhalbDerKinowoche" abgelehnt

    Beispiele:
      | beginn           |
      | 06.01.2027 23:59 |
      | 14.01.2027 00:00 |

  @nur-fachlich
  Szenario: INV-3 In einem freigegebenen Wochenplan wird nichts mehr geplant
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "09.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "WochenplanBereitsFreigegeben" abgelehnt

  Szenario: INV-6 Eine Filmvorstellung ohne Film wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" eine Filmvorstellung ohne Film am "08.01.2027 20:00" in "Saal 1" plant
    Dann wird der Vorgang mit "FilmOderTitelFehlt" abgelehnt

  @nur-fachlich
  Szenario: INV-6 Film und eigener Titel zugleich werden abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" mit dem eigenen Titel "Kultabend" am "08.01.2027 20:00" in "Saal 1" plant
    Dann wird der Vorgang mit "FilmUndTitelAngegeben" abgelehnt

  @nur-fachlich
  Szenario: Ein unbekannter Film wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" einen unbekannten Film am "08.01.2027 20:00" in "Saal 1" plant
    Dann wird der Vorgang mit "FilmUnbekannt" abgelehnt

  @nur-fachlich
  Szenario: Ein unbekannter Saal wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "08.01.2027 20:00" in einem unbekannten Saal plant
    Dann wird der Vorgang mit "SaalUnbekannt" abgelehnt

  @nur-fachlich
  Szenario: Vor seiner Einrichtung ist ein Saal nicht verfügbar
    Angenommen es gibt den Saal "Saal 3" mit 80 Plätzen ab "08.01.2027"
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "07.01.2027 20:00" in "Saal 3" für "11,00" Euro plant
    Dann wird der Vorgang mit "SaalAmTagNichtVerfuegbar" abgelehnt

  Szenariogrundriss: INV-8 Eine ungültige Dauer wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" das Konzert "Jazz-Abend" mit <minuten> Minuten am "08.01.2027 19:00" in "Saal 1" für "25,00" Euro plant
    Dann wird der Vorgang mit "UngueltigeDauer" abgelehnt

    Beispiele:
      | minuten |
      | 0       |
      | 1441    |

  Szenario: INV-7 Eine Filmvorstellung ohne Kartenpreis wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" den Film "Pulp Fiction" am "08.01.2027 20:00" in "Saal 1" ohne Kartenpreis plant
    Dann wird der Vorgang mit "KartenpreisFehlt" abgelehnt

  @nur-fachlich
  Szenario: INV-7 Eine Schulveranstaltung mit Kartenpreis wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" eine Schulveranstaltung mit dem Film "Pulp Fiction" am "08.01.2027 10:00" in "Saal 1" für "5,00" Euro plant
    Dann wird der Vorgang mit "KartenpreisUnzulaessig" abgelehnt
