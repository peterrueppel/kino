# language: de
Funktionalität: Plätze vorschlagen

  Szenario: Die hinterste passende Reihe wird vorgeschlagen
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Sitzplätze "3/3" sind verkauft
    Wenn der Kinobesucher sich 3 Sitzplätze vorschlagen lässt
    Dann werden die Sitzplätze "2/1, 2/2, 2/3" vorgeschlagen

  Szenario: Es gibt nicht genug zusammenhängende Plätze
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Wenn der Kinobesucher sich 6 Sitzplätze vorschlagen lässt
    Dann werden die Sitzplätze "" vorgeschlagen
