# language: de
Funktionalität: Kinokarte entwerten

  Szenario: Eine gültige Kinokarte erhält Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann erhält der Kinobesucher Zutritt

  Szenario: INV-1 Eine Kopie erhält keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Und die Kinokarte ist schon entwertet
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteBereitsEntwertet" abgelehnt

  Szenario: INV-2 Die Kinokarte gilt für eine andere Vorstellung
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Und am selben Tag läuft auch "Jazzabend"
    Wenn der Einlasser die Kinokarte für "Jazzabend" scannt
    Dann wird der Vorgang mit "FalscheVorstellung" abgelehnt

  Szenario: INV-3 Eine zurückgegebene Kinokarte erhält keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Und die ausgestellte Kinokarte wurde zurückgegeben
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteGesperrt" abgelehnt

  Szenario: Die Kinokarte gibt es nicht
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:30"
    Wenn der Einlasser für "Pulp Fiction" den Code "gefälscht" scannt
    Dann wird der Vorgang mit "KinokarteUnbekannt" abgelehnt

  Szenario: INV-4 Der Einlass beginnt 1 Stunde vor Beginn der Vorstellung
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 19:00"
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann erhält der Kinobesucher Zutritt

  @nur-fachlich
  Szenario: INV-4 Vor dem Einlass gibt es keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 18:59"
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KeinEinlass" abgelehnt

  Szenario: INV-4 Der Einlass endet 30 Minuten nach Beginn des Films
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" mit 26 Minuten Werbung und Eisverkauf ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 20:56"
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann erhält der Kinobesucher Zutritt

  @nur-fachlich
  Szenario: INV-4 Nach dem Einlass gibt es keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" mit 26 Minuten Werbung und Eisverkauf ist eine Kinokarte ausgestellt
    Und es ist der "08.01.2027 20:57"
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KeinEinlass" abgelehnt
