# language: de
Funktionalität: Vorstellung absetzen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Eine abgesetzte Vorstellung fehlt im öffentlichen Wochenplan
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" absetzt
    Dann ist die Vorstellung am "08.01.2027 20:00" in "Saal 1" vom Kinomanager abgesetzt
    Und im öffentlichen Wochenplan zum "08.01.2027" stehen keine Vorstellungen

  @nur-fachlich
  Szenario: INV-5 Nach dem Beginn wird nicht mehr abgesetzt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und es ist der "08.01.2027 20:00"
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" absetzt
    Dann wird der Vorgang mit "VorstellungBereitsBegonnen" abgelehnt

  @nur-fachlich
  Szenario: INV-5 Zweimal absetzen wird abgelehnt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und die Vorstellung am "08.01.2027 20:00" in "Saal 1" ist abgesetzt
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" absetzt
    Dann wird der Vorgang mit "VorstellungBereitsAbgesetzt" abgelehnt

  @nur-fachlich
  Szenario: INV-5 Im Entwurf wird nicht abgesetzt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" absetzt
    Dann wird der Vorgang mit "WochenplanNichtFreigegeben" abgelehnt

  @nur-fachlich
  Szenario: Eine unbekannte Vorstellung wird abgelehnt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" eine unbekannte Vorstellung absetzt
    Dann wird der Vorgang mit "VorstellungUnbekannt" abgelehnt
