/** Texte aus konzeption/ux/saalverwaltung/ux.md. */
export const FEHLERTEXTE = {
  SaalnameBereitsVergeben: 'Es gibt schon einen Saal mit diesem Namen. Wähle einen anderen Namen.',
  UmbauAmSelbenTagVorhanden:
    'Für diesen Tag gibt es schon eine Bestuhlung. Wähle einen anderen ersten Tag.',
  Eingabe:
    'Prüfe deine Angaben: Name und erster Tag dürfen nicht fehlen, jede Reihe braucht eine eigene Bezeichnung und mindestens 1 Platz.',
  technisch: 'Der Saal konnte nicht gespeichert werden. Deine Eingaben bleiben erhalten.',
} as const;
export const LADEFEHLER = { technisch: 'Die Säle konnten nicht geladen werden.' } as const;
