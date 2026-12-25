# Vorstellungen zum Verkauf anzeigen

**Als** Kassenmitarbeiter
**möchte ich** die Vorstellungen eines Tages mit ihrer Auslastung sehen,
**damit** ich Kinobesuchern schnell sagen kann, wo es noch Plätze gibt, und den Verkauf beginnen kann.

## Beschreibung
Die Kasse zeigt zuerst den heutigen Tag. Der Kassenmitarbeiter kann andere Tage ansehen, auch vergangene. Je Vorstellung steht dort, wie viel Prozent der Plätze verkauft sind.

## Regeln
- INV-4: Hat eine Vorstellung begonnen, wird für sie nichts mehr verkauft. Sie bleibt sichtbar.
- Nur verkaufte Plätze zählen zur Auslastung, laufende Reservierungen nicht.
- Die Auslastung wird abgerundet, ist aber mindestens 1 %, sobald ein Platz verkauft ist. 100 % heißt ausgebucht.
- Abgesetzte Vorstellungen erscheinen nicht.

## Bezug
- Kontext: Kartenverkauf
- Operation: `VorstellungenZumVerkaufAnzeigen`
- Akzeptanztests: `acceptance-tests/vorstellungen-zum-verkauf-anzeigen.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
