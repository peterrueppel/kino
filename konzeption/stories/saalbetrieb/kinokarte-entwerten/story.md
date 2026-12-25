# Kinokarte entwerten

**Als** Einlasser
**möchte ich** eine Kinokarte beim Einlass scannen,
**damit** nur Berechtigte in den Saal kommen und jede Kinokarte nur einmal gilt.

## Beschreibung
Der Einlasser wählt die Vorstellung und scannt die Kinokarten.

## Regeln
- INV-1: Eine Kinokarte wird höchstens einmal entwertet.
- INV-2: Eine Kinokarte gilt nur für ihre Vorstellung.
- INV-3: Eine gesperrte Kinokarte erhält keinen Zutritt.
- INV-4: Zutritt gibt es nur während des Einlasses, von 1 Stunde vor Beginn der Vorstellung bis 30 Minuten nach Beginn des Films.

## Bezug
- Kontext: Saalbetrieb
- Operation: `KinokarteEntwerten`
- Akzeptanztests: `acceptance-tests/kinokarte-entwerten.feature`
- Annahmen und offene Fragen: siehe `notes.md` des Kontexts und `konzeption/docs/experiment-annahmen.md`
