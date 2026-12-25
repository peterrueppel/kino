# language: de
Funktionalität: Wochenplan anlegen

  Szenario: Ein leerer Wochenplan entsteht als Entwurf
    Wenn der Kinomanager den Wochenplan ab "14.01.2027" anlegt
    Dann ist der Wochenplan ab "14.01.2027" ein Entwurf ohne Vorstellungen

  @nur-fachlich
  Szenariogrundriss: INV-9 Die Kinowoche beginnt am Donnerstag
    Wenn der Kinomanager den Wochenplan ab "<tag>" anlegt
    Dann wird der Vorgang mit "KinowocheBeginntNichtAmDonnerstag" abgelehnt

    Beispiele:
      | tag        |
      | 13.01.2027 |
      | 15.01.2027 |

  @nur-fachlich
  Szenario: Ein zweiter Wochenplan für dieselbe Kinowoche wird abgelehnt
    Angenommen es gibt den Wochenplan ab "07.01.2027"
    Wenn der Kinomanager den Wochenplan ab "07.01.2027" anlegt
    Dann wird der Vorgang mit "WochenplanExistiertBereits" abgelehnt
