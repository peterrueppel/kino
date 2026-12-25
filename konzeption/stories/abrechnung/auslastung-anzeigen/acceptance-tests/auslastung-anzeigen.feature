# language: de
Funktionalität: Auslastung anzeigen

  Szenario: Verkaufte Kinokarten, Einnahmen und Auslastung
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und für "Pulp Fiction" sind 2 Kinokarten zu "11.00" Euro verkauft
    Wenn der Kinomanager die Auslastung vom "07.01.2027" bis "13.01.2027" ansieht
    Dann hat "Pulp Fiction" 2 verkaufte Kinokarten, "22.00" Euro Einnahmen und "13.3" Prozent Auslastung

  Szenario: Vorstellungen außerhalb des Zeitraums fehlen
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Wenn der Kinomanager die Auslastung vom "09.01.2027" bis "13.01.2027" ansieht
    Dann zeigt die Auslastung keine Vorstellungen

  Szenario: Eine abgesetzte Vorstellung ist gekennzeichnet
    Angenommen abgerechnet wird "Pulp Fiction" am "08.01.2027 20:00" mit 15 Plätzen
    Und "Pulp Fiction" ist abgesetzt
    Wenn der Kinomanager die Auslastung vom "07.01.2027" bis "13.01.2027" ansieht
    Dann hat "Pulp Fiction" 0 verkaufte Kinokarten, "0.00" Euro Einnahmen und "0.0" Prozent Auslastung
    Und ist "Pulp Fiction" in der Auslastung als abgesetzt gekennzeichnet
