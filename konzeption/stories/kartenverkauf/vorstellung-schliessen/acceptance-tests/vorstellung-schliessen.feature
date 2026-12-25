# language: de
Funktionalität: Vorstellung schließen

  @nur-fachlich
  Szenario: Unbar bezahlte Kinokarten werden automatisch erstattet
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Wenn die Vorstellung abgesetzt wird
    Dann erstattet das Bezahlsystem "22.00" Euro
    Und erfährt "besuch@example.org" per E-Mail von der Absetzung
    Und ist seine Kinokarte für "2/1" zurückgegeben

  Szenario: INV-10 Bar bezahlte Kinokarten bleiben bis zur Rückgabe an der Kasse gültig
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" bar an der Kasse gekauft
    Und die Vorstellung ist abgesetzt
    Und es ist der "09.01.2027 12:00"
    Wenn der Kassenmitarbeiter die Kinokarte für "2/1" an der Kasse zurücknimmt
    Dann ist seine Kinokarte für "2/1" zurückgegeben
    Und sind seine Kinokarten für die Sitzplätze "2/2" gültig

  Szenario: INV-4 Danach wird nichts mehr verkauft
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und die Vorstellung ist abgesetzt
    Wenn der Kinobesucher den Belegungsplan ansieht
    Dann ist die Vorstellung nicht mehr buchbar
