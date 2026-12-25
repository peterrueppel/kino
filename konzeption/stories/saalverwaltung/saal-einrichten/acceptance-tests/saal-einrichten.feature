# language: de
Funktionalität: Saal einrichten

  Szenario: INV-1 Ein Saal wird mit seiner ersten Bestuhlung eingerichtet
    Wenn der Kinoadmin den Saal "Saal 1" mit 10 Reihen zu 12 Plätzen ab "01.01.2027" einrichtet
    Dann hat der Saal "Saal 1" ab "01.01.2027" eine Bestuhlung mit 10 Reihen und 120 Plätzen

  Szenario: INV-2 Zwei Säle heißen nicht gleich
    Angenommen der Saal "Saal 1" ist mit 10 Reihen zu 12 Plätzen ab "01.01.2027" eingerichtet
    Wenn der Kinoadmin den Saal "saal 1" mit 2 Reihen zu 5 Plätzen ab "01.02.2027" einrichtet
    Dann wird der Vorgang mit "SaalnameBereitsVergeben" abgelehnt
