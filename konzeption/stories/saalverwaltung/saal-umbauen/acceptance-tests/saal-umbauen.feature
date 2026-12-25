# language: de
Funktionalität: Saal umbauen

  Szenario: INV-1 Nach dem Umbau beginnt die Zählung bei Reihe 6
    Angenommen der Saal "Saal 1" ist mit 10 Reihen zu 12 Plätzen ab "01.01.2027" eingerichtet
    Wenn der Kinoadmin den Saal "Saal 1" ab "01.07.2027" auf die Reihen 6 bis 10 zu 12 Plätzen umbaut
    Dann hat der Saal "Saal 1" ab "01.07.2027" eine Bestuhlung mit 5 Reihen und 60 Plätzen
    Und hat der Saal "Saal 1" ab "01.01.2027" eine Bestuhlung mit 10 Reihen und 120 Plätzen

  Szenario: INV-1 Ein zweiter Umbau am selben Tag wird abgelehnt
    Angenommen der Saal "Saal 1" ist mit 10 Reihen zu 12 Plätzen ab "01.01.2027" eingerichtet
    Wenn der Kinoadmin den Saal "Saal 1" ab "01.01.2027" auf die Reihen 6 bis 10 zu 12 Plätzen umbaut
    Dann wird der Vorgang mit "UmbauAmSelbenTagVorhanden" abgelehnt
