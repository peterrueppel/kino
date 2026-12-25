# language: de
Funktionalität: Vorstellung entfernen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Wochenplan ab "07.01.2027"

  Szenario: Nach dem Entfernen ist der Wochenplan leer
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" entfernt
    Dann ist der Wochenplan ab "07.01.2027" ein Entwurf ohne Vorstellungen

  @nur-fachlich
  Szenario: Eine unbekannte Vorstellung wird abgelehnt
    Wenn der Kinomanager im Wochenplan ab "07.01.2027" eine unbekannte Vorstellung entfernt
    Dann wird der Vorgang mit "VorstellungUnbekannt" abgelehnt

  @nur-fachlich
  Szenario: INV-3 Aus einem freigegebenen Wochenplan wird nichts entfernt
    Angenommen der Film "Pulp Fiction" ist am "08.01.2027 20:00" in "Saal 1" geplant
    Und der Wochenplan ab "07.01.2027" ist freigegeben
    Wenn der Kinomanager die Vorstellung am "08.01.2027 20:00" in "Saal 1" entfernt
    Dann wird der Vorgang mit "WochenplanBereitsFreigegeben" abgelehnt
