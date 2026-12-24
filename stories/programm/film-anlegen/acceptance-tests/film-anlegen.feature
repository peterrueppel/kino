# language: de
Funktionalität: Film anlegen

  Szenario: Ein Film wird angelegt
    Wenn der Kinomanager den Film "Pulp Fiction" mit 154 Minuten und "FSK16" anlegt
    Dann gibt es den Film "Pulp Fiction"

  Szenario: INV-1 Ein Film mit genau 6 Stunden wird angelegt
    Wenn der Kinomanager den Film "Pulp Fiction" mit 360 Minuten und "FSK16" anlegt
    Dann gibt es den Film "Pulp Fiction"

  Szenariogrundriss: INV-1 Eine ungültige Laufzeit wird abgelehnt
    Wenn der Kinomanager den Film "Pulp Fiction" mit <minuten> Minuten und "FSK16" anlegt
    Dann wird das Anlegen mit "UngueltigeLaufzeit" abgelehnt

    Beispiele:
      | minuten |
      | 0       |
      | 361     |

  Szenario: INV-2 Ein Titel aus Leerzeichen wird abgelehnt
    Wenn der Kinomanager den Film "   " mit 154 Minuten und "FSK16" anlegt
    Dann wird das Anlegen mit "FilmtitelFehlt" abgelehnt

  Szenario: INV-2 Ein leerer Titel wird abgelehnt
    Wenn der Kinomanager den Film "" mit 154 Minuten und "FSK16" anlegt
    Dann wird das Anlegen mit "FilmtitelFehlt" abgelehnt
