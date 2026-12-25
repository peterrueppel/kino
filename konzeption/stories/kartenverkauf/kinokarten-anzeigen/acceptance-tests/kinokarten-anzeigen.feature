# language: de
Funktionalität: Kinokarten anzeigen

  Szenario: Alle Kinokarten eines Kaufs
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "08.01.2027 20:00" mit 3 Reihen zu 5 Plätzen für "11.00" Euro
    Und der Kinobesucher hat die Sitzplätze "2/1, 2/2" online gekauft
    Wenn der Kinobesucher seine Kinokarten ansieht
    Dann sind seine Kinokarten für die Sitzplätze "2/1, 2/2" gültig

  Szenario: Die Auftragsnummer ist unbekannt
    Wenn der Kinobesucher die Kinokarten zur Auftragsnummer "gibt-es-nicht" ansieht
    Dann wird der Vorgang mit "AuftragUnbekannt" abgelehnt
