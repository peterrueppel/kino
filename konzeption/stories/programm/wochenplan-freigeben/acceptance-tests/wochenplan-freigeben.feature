# language: de
Funktionalität: Wochenplan freigeben

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Der freigegebene Wochenplan ist öffentlich
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" freigibt
    Dann ist der Wochenplan ab "07.01.2027" freigegeben
    Und im öffentlichen Wochenplan zum "08.01.2027" steht die Vorstellung "Pulp Fiction"

  @nur-fachlich
  Szenario: INV-10 Es zählt die Saalgröße am Tag der Vorstellung
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" freigibt
    Dann ist die Vorstellung am "08.01.2027 20:00" mit 200 Plätzen veröffentlicht
    Und ist die Vorstellung am "11.01.2027 20:00" mit 140 Plätzen veröffentlicht

  Szenario: INV-4 Ein leerer Wochenplan wird nicht freigegeben
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" freigibt
    Dann wird der Vorgang mit "WochenplanLeer" abgelehnt

  @nur-fachlich
  Szenario: INV-4 Ein Wochenplan wird nur einmal freigegeben
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" freigibt
    Dann wird der Vorgang mit "WochenplanBereitsFreigegeben" abgelehnt

  @nur-fachlich
  Szenario: Eine gleichzeitig entstandene Überschneidung an der Wochengrenze verhindert die Freigabe
    Angenommen es gibt den Wochenplan ab "14.01.2027"
    Und gleichzeitig ist der Film "Pulp Fiction" am "13.01.2027 23:00" und am "14.01.2027 01:00" in "Saal 1" geplant worden
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" freigibt
    Dann wird der Vorgang mit "SaalBelegt" abgelehnt
