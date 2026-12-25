# language: de
Funktionalität: Film korrigieren

  Szenario: Die Angaben werden ersetzt, Verleihvorgaben und Werbung bleiben
    Angenommen es gibt den Film "Pulp Fictoin" mit 145 Minuten und "FSK12"
    Und dem Film "Pulp Fictoin" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und für den Film "Pulp Fictoin" ist die Verleihvorgabe "nur im größten Saal" erfasst
    Wenn der Kinomanager den Film "Pulp Fictoin" auf "Pulp Fiction" mit 154 Minuten und "FSK16" korrigiert
    Und der Kinomanager die Filme zur Planung ansieht
    Dann hat der Film "Pulp Fiction" eine Laufzeit von 154 Minuten und die Altersfreigabe "FSK16"
    Und der Film "Pulp Fiction" hat den Werbespot "Limonade" mit 16 Minuten
    Und der Film "Pulp Fiction" hat die Verleihvorgabe "nur im größten Saal"

  Szenariogrundriss: INV-1 Eine ungültige Laufzeit wird abgelehnt
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Wenn der Kinomanager den Film "Pulp Fiction" auf "Pulp Fiction" mit <minuten> Minuten und "FSK16" korrigiert
    Dann wird der Vorgang mit "UngueltigeLaufzeit" abgelehnt

    Beispiele:
      | minuten |
      | 0       |
      | 361     |

  Szenario: INV-2 Ein leerer Titel wird abgelehnt
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Wenn der Kinomanager den Film "Pulp Fiction" auf " " mit 154 Minuten und "FSK16" korrigiert
    Dann wird der Vorgang mit "FilmtitelFehlt" abgelehnt

  Szenario: Eine geplante Vorstellung behält Titel und Ende
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"
    Und der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager den Film "Pulp Fiction" auf "Pulp Fiction (OmU)" mit 160 Minuten und "FSK18" korrigiert
    Dann enthält der Wochenplan ab "07.01.2027" die Vorstellung "Pulp Fiction" in "Saal 1" von "08.01.2027 20:00" bis "08.01.2027 22:44"
