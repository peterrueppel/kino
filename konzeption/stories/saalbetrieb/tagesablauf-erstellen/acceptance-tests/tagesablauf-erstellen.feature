# language: de
Funktionalität: Tagesablauf erstellen

  @nur-fachlich
  Szenario: INV-1 Überschneidungen werden abgelehnt
    Wenn für "Saal 1" am "08.01.2027" Ablaufpunkte von "20:00" bis "22:00" und von "21:59" bis "23:00" gemeldet werden
    Dann werden die Ablaufpunkte als ungültig abgelehnt

  @nur-fachlich
  Szenario: Aneinandergrenzende Ablaufpunkte sind erlaubt
    Wenn für "Saal 1" am "08.01.2027" Ablaufpunkte von "20:00" bis "22:00" und von "22:00" bis "23:00" gemeldet werden
    Dann hat der Tagesablauf von "Saal 1" am "08.01.2027" 2 Ablaufpunkte
