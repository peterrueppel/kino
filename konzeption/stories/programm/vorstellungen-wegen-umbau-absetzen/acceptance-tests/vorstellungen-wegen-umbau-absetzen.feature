# language: de
Funktionalität: Vorstellungen wegen Umbau absetzen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: INV-5 Vorstellungen ab dem Umbautag werden abgesetzt
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn "Saal 1" ab "11.01.2027" auf 140 Plätze umgebaut wird
    Dann ist die Vorstellung am "11.01.2027 20:00" in "Saal 1" wegen Saalumbaus abgesetzt
    Und ist die Vorstellung am "10.01.2027 20:00" in "Saal 1" nicht abgesetzt
    Und im Wochenplan ab "07.01.2027" sind noch 1 Zusatzvorstellungen möglich

  Szenario: Ein Entwurf bleibt unberührt
    Angenommen der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Wenn "Saal 1" ab "11.01.2027" auf 140 Plätze umgebaut wird
    Dann ist die Vorstellung am "11.01.2027 20:00" in "Saal 1" nicht abgesetzt

  @nur-fachlich
  Szenario: Eine Wiederholung setzt keine Zusatzvorstellung ab
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Und die Zusatzvorstellung "Pulp Fiction" ist am "12.01.2027 20:00" in "Saal 1" geplant
    Wenn "Saal 1" ab "11.01.2027" auf 140 Plätze umgebaut wird
    Dann ist die Vorstellung am "12.01.2027 20:00" in "Saal 1" nicht abgesetzt
