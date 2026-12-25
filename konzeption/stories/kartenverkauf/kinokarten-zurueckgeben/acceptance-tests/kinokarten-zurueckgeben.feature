# language: de
Funktionalität: Kinokarten zurückgeben

  Szenario: INV-10 Eine einzelne Kinokarte wird erstattet
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Und es ist der "08.01.2027 18:59"
    Wenn der Kinobesucher die Kinokarte für "2/1" online zurückgibt
    Dann ist seine Kinokarte für "2/1" zurückgegeben
    Und sind seine Kinokarten für die Sitzplätze "2/2" gültig

  @nur-fachlich
  Szenario: Unbar bezahlte Kinokarten erstattet das Bezahlsystem
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Wenn der Kinobesucher die Kinokarte für "2/1" online zurückgibt
    Dann erstattet das Bezahlsystem "11.00" Euro

  @nur-fachlich
  Szenario: INV-10 Genau 1 Stunde vor Beginn ist es zu spät
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Und es ist der "08.01.2027 19:00"
    Wenn der Kinobesucher die Kinokarte für "2/1" online zurückgibt
    Dann wird der Vorgang mit "RueckgabefristAbgelaufen" abgelehnt

  Szenario: INV-10 Auch an der Kasse ist es 1 Stunde vor Beginn zu spät
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" bar an der Kasse gekauft
    Und es ist der "08.01.2027 19:00"
    Wenn der Kassenmitarbeiter die Kinokarte für "2/1" an der Kasse zurücknimmt
    Dann wird der Vorgang mit "RueckgabefristAbgelaufen" abgelehnt

  Szenario: INV-7 Bar bezahlte Kinokarten werden online nicht erstattet
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" bar an der Kasse gekauft
    Wenn der Kinobesucher die Kinokarte für "2/1" online zurückgibt
    Dann wird der Vorgang mit "BarerstattungNurAnDerKasse" abgelehnt

  Szenario: INV-7 Bar bezahlte Kinokarten werden an der Kasse erstattet
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" bar an der Kasse gekauft
    Wenn der Kassenmitarbeiter die Kinokarte für "2/1" an der Kasse zurücknimmt
    Dann ist seine Kinokarte für "2/1" zurückgegeben

  @nur-fachlich
  Szenario: INV-10 Eine Kinokarte wird nicht zweimal zurückgegeben
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Und die Kinokarte für "2/1" ist schon zurückgegeben
    Wenn der Kinobesucher die Kinokarte für "2/1" online zurückgibt
    Dann wird der Vorgang mit "KinokarteNichtGueltig" abgelehnt
