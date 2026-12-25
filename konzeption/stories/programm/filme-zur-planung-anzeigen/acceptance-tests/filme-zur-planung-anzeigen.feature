# language: de
Funktionalität: Filme zur Planung anzeigen

  Szenario: Es gibt noch keine Filme
    Angenommen es gibt keine Filme
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann sieht er keine Filme

  Szenario: Ein Film ohne Werbung und Verleihvorgaben wird mit seinen Angaben angezeigt
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann hat der Film "Pulp Fiction" eine Laufzeit von 154 Minuten und die Altersfreigabe "FSK16"
    Und der Film "Pulp Fiction" dauert als Filmvorstellung 164 Minuten
    Und der Film "Pulp Fiction" hat keine Werbung und keine Verleihvorgaben

  Szenario: Werbung und Verleihvorgaben werden angezeigt
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und dem Film "Pulp Fiction" ist der Werbespot "Limonade" mit 16 Minuten zugeordnet
    Und für den Film "Pulp Fiction" ist die Verleihvorgabe "mindestens zwei Wochen im größten Saal" erfasst
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann dauert der Film "Pulp Fiction" als Filmvorstellung 180 Minuten
    Und der Film "Pulp Fiction" hat den Werbespot "Limonade" mit 16 Minuten
    Und der Film "Pulp Fiction" hat die Verleihvorgabe "mindestens zwei Wochen im größten Saal"

  Szenario: Die Filme sind nach Titel sortiert
    Angenommen es gibt den Film "Pulp Fiction" mit 154 Minuten und "FSK16"
    Und es gibt den Film "Casablanca" mit 102 Minuten und "FSK6"
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann sieht er die Filme in der Reihenfolge "Casablanca", "Pulp Fiction"

  Szenario: Die Titel werden Wort für Wort sortiert
    Angenommen es gibt den Film "Derby" mit 95 Minuten und "FSK6"
    Und es gibt den Film "Der Pate" mit 175 Minuten und "FSK16"
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann sieht er die Filme in der Reihenfolge "Der Pate", "Derby"

  Szenario: Zwei Filme mit gleichem Titel erscheinen beide
    Angenommen es gibt den Film "Nosferatu" mit 94 Minuten und "FSK12"
    Und es gibt den Film "Nosferatu" mit 132 Minuten und "FSK16"
    Wenn der Kinomanager die Filme zur Planung ansieht
    Dann sieht er 2 Filme mit dem Titel "Nosferatu"
