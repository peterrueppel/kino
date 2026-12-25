# language: de
Funktionalität: Säle anzeigen

  Szenario: Die Säle sind nach Name sortiert
    Angenommen der Saal "Saal 2" ist mit 5 Reihen zu 10 Plätzen ab "01.01.2027" eingerichtet
    Und der Saal "Saal 1" ist mit 10 Reihen zu 12 Plätzen ab "01.01.2027" eingerichtet
    Wenn der Kinoadmin die Säle ansieht
    Dann sieht er die eingerichteten Säle "Saal 1, Saal 2"

  Szenario: Es gibt noch keine Säle
    Wenn der Kinoadmin die Säle ansieht
    Dann sieht er die eingerichteten Säle ""
