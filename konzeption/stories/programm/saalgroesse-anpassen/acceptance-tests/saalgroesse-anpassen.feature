# language: de
Funktionalität: Saalgröße anpassen

  @nur-fachlich
  Szenario: INV-1 Die neue Saalgröße gilt ab dem Umbautag
    Angenommen es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Wenn die Größe von "Saal 1" ab "01.07.2027" auf 140 Plätze angepasst wird
    Und der Kinomanager die Säle zur Planung am "30.06.2027" ansieht
    Dann sieht er die Säle "Saal 1 (200 Plätze)"
    Wenn der Kinomanager die Säle zur Planung am "01.07.2027" ansieht
    Dann sieht er die Säle "Saal 1 (140 Plätze)"

  @nur-fachlich
  Szenario: INV-1 Am selben Tag gilt die letzte Meldung
    Angenommen es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Wenn die Größe von "Saal 1" ab "01.01.2027" auf 140 Plätze angepasst wird
    Und der Kinomanager die Säle zur Planung am "01.01.2027" ansieht
    Dann sieht er die Säle "Saal 1 (140 Plätze)"
