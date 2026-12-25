# language: de
Funktionalität: Zusatzvorstellung planen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: INV-13 Der Ersatz steht sofort im öffentlichen Wochenplan
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "12.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Pulp Fiction" in "Saal 1" von "12.01.2027 20:00" bis "12.01.2027 23:00"
    Und im Wochenplan ab "07.01.2027" sind noch 0 Zusatzvorstellungen möglich

  @nur-fachlich
  Szenario: INV-13 Ohne Absetzung wegen Umbaus gibt es keinen Ersatz
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "12.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "KeinErsatzMoeglich" abgelehnt

  @nur-fachlich
  Szenario: INV-13 Ein von Hand abgesetzter Ersatz gibt keinen neuen frei
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Und die Zusatzvorstellung "Pulp Fiction" ist am "12.01.2027 20:00" in "Saal 1" geplant
    Und die Vorstellung am "12.01.2027 20:00" in "Saal 1" ist abgesetzt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "12.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "KeinErsatzMoeglich" abgelehnt

  Szenario: INV-12 Der Beginn liegt in der Zukunft
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Und es ist der "12.01.2027 20:00"
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "12.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "BeginnNichtInDerZukunft" abgelehnt

  @nur-fachlich
  Szenario: INV-3 In einem Entwurf gibt es keine Zusatzvorstellungen
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "12.01.2027 20:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "WochenplanNichtFreigegeben" abgelehnt

  Szenario: INV-1 Der Saal ist belegt
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "10.01.2027 21:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "SaalBelegt" abgelehnt

  Szenario: INV-2 Der Beginn liegt in der Kinowoche
    Angenommen der Film "Pulp Fiction" ist am "10.01.2027 20:00" in "Saal 1" geplant
    Und der Film "Pulp Fiction" ist am "11.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Und "Saal 1" wird ab "11.01.2027" auf 140 Plätze umgebaut
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" die Zusatzvorstellung "Pulp Fiction" am "14.01.2027 00:00" in "Saal 1" für "11,00" Euro plant
    Dann wird der Vorgang mit "BeginnAusserhalbDerKinowoche" abgelehnt
