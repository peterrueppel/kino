# language: de
Funktionalität: Kinokarte entwerten

  Szenario: Eine gültige Kinokarte erhält Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann erhält der Kinobesucher Zutritt

  Szenario: INV-1 Eine Kopie erhält keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und die Kinokarte ist schon entwertet
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteBereitsEntwertet" abgelehnt

  Szenario: INV-2 Die Kinokarte gilt für eine andere Vorstellung
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und am selben Tag läuft auch "Jazzabend"
    Wenn der Einlasser die Kinokarte für "Jazzabend" scannt
    Dann wird der Vorgang mit "FalscheVorstellung" abgelehnt

  Szenario: INV-3 Eine zurückgegebene Kinokarte erhält keinen Zutritt
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Und die ausgestellte Kinokarte wurde zurückgegeben
    Wenn der Einlasser die Kinokarte für "Pulp Fiction" scannt
    Dann wird der Vorgang mit "KinokarteGesperrt" abgelehnt

  Szenario: Die Kinokarte gibt es nicht
    Angenommen für "Pulp Fiction" am "08.01.2027 20:00" ist eine Kinokarte ausgestellt
    Wenn der Einlasser für "Pulp Fiction" den Code "gefälscht" scannt
    Dann wird der Vorgang mit "KinokarteUnbekannt" abgelehnt
