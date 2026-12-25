# language: de
Funktionalität: Kauf abschließen

  Szenario: INV-9 Online bezahlen und Kinokarten erhalten
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kinobesucher online mit der E-Mail-Adresse "besuch@example.org" bezahlt
    Dann erhält er Kinokarten für die Sitzplätze "2/1, 2/2" zum Gesamtpreis von "22.00" Euro

  Szenario: INV-7 An der Kasse ohne E-Mail-Adresse bar bezahlen
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kassenmitarbeiter an der Kasse bar kassiert
    Dann erhält er Kinokarten für die Sitzplätze "2/1, 2/2" zum Gesamtpreis von "22.00" Euro

  Szenario: Die Zahlung wird abgelehnt, die Reservierung bleibt
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Und das Bezahlsystem lehnt Zahlungen ab
    Wenn der Kinobesucher online mit der E-Mail-Adresse "besuch@example.org" bezahlt
    Dann wird der Vorgang mit "ZahlungAbgelehnt" abgelehnt
    Wenn der Kinobesucher den Belegungsplan ansieht
    Dann zeigt der Belegungsplan die Sitzplätze "2/1, 2/2" als "RESERVIERT"

  Szenario: INV-6 Die Reservierung ist abgelaufen
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Und es ist der "04.01.2027 12:10"
    Wenn der Kinobesucher online mit der E-Mail-Adresse "besuch@example.org" bezahlt
    Dann wird der Vorgang mit "ReservierungAbgelaufen" abgelehnt

  @nur-fachlich
  Szenario: INV-7 Online wird nicht bar bezahlt
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kinobesucher online bar bezahlen will
    Dann wird der Vorgang mit "BarzahlungNurAnDerKasse" abgelehnt

  @nur-fachlich
  Szenario: INV-8 Online fehlt die E-Mail-Adresse
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kinobesucher online ohne E-Mail-Adresse bezahlen will
    Dann wird der Vorgang mit "EMailFehlt" abgelehnt

  @nur-fachlich
  Szenario: Die Kinokarten kommen auch per E-Mail
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" für sich reserviert
    Wenn der Kinobesucher online mit der E-Mail-Adresse "besuch@example.org" bezahlt
    Dann gehen 2 Kinokarten per E-Mail an "besuch@example.org"
