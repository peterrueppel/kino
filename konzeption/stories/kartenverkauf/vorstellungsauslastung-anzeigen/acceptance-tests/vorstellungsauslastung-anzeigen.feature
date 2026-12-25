# language: de
Funktionalität: Vorstellungsauslastung anzeigen

  Grundlage:
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro

  Szenario: Kinobesucher sehen, wie voll eine Vorstellung ist
    Angenommen die Sitzplätze "1/1, 1/2, 1/3" sind verkauft
    Und die Sitzplätze "2/1" sind reserviert
    Wenn der Kinobesucher die Auslastung der Kinowoche ab "07.01.2027" ansieht
    Dann sieht der Kinobesucher "Pulp Fiction" mit 37 Prozent Auslastung

  Szenario: Eine ausgebuchte Vorstellung
    Angenommen die Sitzplätze "1/1, 1/2, 1/3, 1/4, 2/1, 2/2, 2/3, 2/4" sind verkauft
    Wenn der Kinobesucher die Auslastung der Kinowoche ab "07.01.2027" ansieht
    Dann sieht der Kinobesucher "Pulp Fiction" als ausgebucht

  Szenario: Eine andere Kinowoche
    Wenn der Kinobesucher die Auslastung der Kinowoche ab "14.01.2027" ansieht
    Dann sieht der Kinobesucher keine Auslastung

  Szenario: INV-4 Begonnene Vorstellungen fehlen
    Angenommen es ist der "08.01.2027 20:00"
    Wenn der Kinobesucher die Auslastung der Kinowoche ab "07.01.2027" ansieht
    Dann sieht der Kinobesucher keine Auslastung

  Szenario: Abgesetzte Vorstellungen fehlen
    Angenommen die Vorstellung ist abgesetzt
    Wenn der Kinobesucher die Auslastung der Kinowoche ab "07.01.2027" ansieht
    Dann sieht der Kinobesucher keine Auslastung
