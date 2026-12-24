# Reservierung: Notizen

Status: **Discover-Entwurf**. Szenarien und API-Vertrag entstehen mit `/design-context Reservierung`.

## Annahmen (zu bestätigen)
- A1: Kunden reservieren ohne Konto, identifiziert nur über die E-Mail-Adresse.
- A2: Höchstens 10 Plätze pro Reservierung (INV-3).
- A3: Stornofrist 30 Minuten vor Beginn (INV-5).
- A4: Reservierungen verfallen nicht automatisch, Bezahlung ist (noch) nicht Teil des Systems.
- A5: Wird eine Vorstellung abgesetzt, werden die Kunden über `VorstellungGeschlossen` informiert. Wie genau, ist offen.

## Offene Fragen
- Gibt es unterschiedliche Platzkategorien (Loge, Parkett, Rollstuhlplatz)?
- Dürfen Plätze einer Reservierung nachträglich geändert werden, oder nur stornieren und neu reservieren?
- Soll eine Reservierung ohne Abholung/Bezahlung vor Beginn verfallen (z. B. 15 Minuten vorher)?
