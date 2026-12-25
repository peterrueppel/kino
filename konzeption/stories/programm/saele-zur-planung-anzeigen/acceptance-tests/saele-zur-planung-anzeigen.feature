# language: de
Funktionalität: Säle zur Planung anzeigen

  Szenario: Es zählt die Saalgröße am gewünschten Tag
    Angenommen es gibt den Saal "Saal 1" mit 200 Plätzen ab "01.01.2027"
    Und es gibt den Saal "Saal 3" mit 80 Plätzen ab "08.01.2027"
    Und "Saal 1" wird ab "09.01.2027" auf 140 Plätze umgebaut
    Und es gibt den Wochenplan ab "07.01.2027"
    Wenn der Kinomanager die Säle zur Planung am "07.01.2027" ansieht
    Dann sieht er die Säle "Saal 1 (200 Plätze)"
    Wenn der Kinomanager die Säle zur Planung am "09.01.2027" ansieht
    Dann sieht er die Säle "Saal 1 (140 Plätze), Saal 3 (80 Plätze)"

  Szenario: Noch kein Saal ist eingerichtet
    Angenommen es gibt den Wochenplan ab "07.01.2027"
    Wenn der Kinomanager die Säle zur Planung am "07.01.2027" ansieht
    Dann sieht er die Säle ""
