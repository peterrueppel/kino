# language: de
Funktionalität: Vorstellungen zum Verkauf anzeigen

  Szenario: Die Kasse zeigt zuerst den heutigen Tag
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Wenn der Kassenmitarbeiter die Kasse öffnet
    Dann zeigt die Kasse "Pulp Fiction" um "20:00" mit 0 Prozent Auslastung
    Und wird "Pulp Fiction" an der Kasse verkauft

  Szenario: Andere Tage lassen sich ansehen
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Wenn der Kassenmitarbeiter die Vorstellungen am "05.01.2027" ansieht
    Dann zeigt die Kasse keine Vorstellungen

  Szenariogrundriss: Die Auslastung ist der Anteil verkaufter Plätze
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Und die Sitzplätze "<verkauft>" sind verkauft
    Wenn der Kassenmitarbeiter die Kasse öffnet
    Dann zeigt die Kasse "Pulp Fiction" um "20:00" mit <prozent> Prozent Auslastung

    Beispiele:
      | verkauft                     | prozent |
      | 1/1                          | 12      |
      | 1/1, 1/2, 1/3, 1/4, 2/1, 2/2 | 75      |

  Szenario: Ist alles verkauft, ist die Vorstellung ausgebucht
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Und die Sitzplätze "1/1, 1/2, 1/3, 1/4, 2/1, 2/2, 2/3, 2/4" sind verkauft
    Wenn der Kassenmitarbeiter die Kasse öffnet
    Dann zeigt die Kasse "Pulp Fiction" um "20:00" mit 100 Prozent Auslastung
    Und ist "Pulp Fiction" an der Kasse ausgebucht

  Szenario: Reservierungen zählen nicht zur Auslastung
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Und die Sitzplätze "1/1, 1/2" sind reserviert
    Wenn der Kassenmitarbeiter die Kasse öffnet
    Dann zeigt die Kasse "Pulp Fiction" um "20:00" mit 0 Prozent Auslastung

  Szenario: INV-4 An vergangenen Tagen wird nichts mehr verkauft
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Und es ist der "05.01.2027 12:00"
    Wenn der Kassenmitarbeiter die Vorstellungen am "04.01.2027" ansieht
    Dann zeigt die Kasse "Pulp Fiction" um "20:00" mit 0 Prozent Auslastung
    Und wird "Pulp Fiction" an der Kasse nicht mehr verkauft

  Szenario: Abgesetzte Vorstellungen erscheinen nicht
    Angenommen es ist der "04.01.2027 12:00"
    Und im Verkauf ist die Vorstellung "Pulp Fiction" am "04.01.2027 20:00" mit 2 Reihen zu 4 Plätzen für "11.00" Euro
    Und die Vorstellung ist abgesetzt
    Wenn der Kassenmitarbeiter die Kasse öffnet
    Dann zeigt die Kasse keine Vorstellungen
