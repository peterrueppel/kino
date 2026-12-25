# language: de
Funktionalität: Einlass anzeigen

  Szenario: Vergangene und spätere Vorstellungen stehen nicht zur Wahl
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Und im Ablauf von "Saal 2" steht das Konzert "Jazzabend" am "08.01.2027 15:00" mit 120 Minuten
    Und im Ablauf von "Saal 3" steht das Konzert "Orgelkonzert" am "08.01.2027 21:00" mit 60 Minuten
    Und es ist der "08.01.2027 19:30"
    Wenn der Einlasser den Einlass ansieht
    Dann ist gerade Einlass für "Pulp Fiction"

  Szenario: Gerade ist kein Einlass
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "08.01.2027 20:00" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Und es ist der "08.01.2027 12:00"
    Wenn der Einlasser den Einlass ansieht
    Dann beginnt der nächste Einlass um "19:00" für "Pulp Fiction"

  Szenario: Einlass für eine Vorstellung nach Mitternacht
    Angenommen im Ablauf von "Saal 1" steht "Pulp Fiction" am "09.01.2027 00:15" mit 16 Minuten Werbung, 10 Minuten Eisverkauf und 154 Minuten Film
    Und es ist der "08.01.2027 23:30"
    Wenn der Einlasser den Einlass ansieht
    Dann ist gerade Einlass für "Pulp Fiction"
