/** Texte aus konzeption/ux/saalverwaltung/ux.md. */
export const FEHLERTEXTE = {
  SaalnameBereitsVergeben: 'Es gibt schon einen Saal mit diesem Namen. Wähle einen anderen Namen.',
  UmbauAmSelbenTagVorhanden:
    'Für diesen Tag gibt es schon eine Bestuhlung. Wähle einen anderen ersten Tag.',
  NameFehlt: 'Gib den Namen des Saals ein.',
  TagFehlt: 'Wähle den ersten Tag.',
  BezeichnungFehlt: 'Gib eine Bezeichnung ein.',
  BezeichnungDoppelt: 'Diese Bezeichnung gibt es schon.',
  PlaetzeFehlen: 'Mindestens 1 Platz.',
  ReiheFehlt: 'Ein Saal braucht mindestens eine Reihe.',
  Eingabe:
    'Prüfe deine Angaben: Name und erster Tag dürfen nicht fehlen, jede Reihe braucht eine eigene Bezeichnung und mindestens 1 Platz.',
  technisch: 'Der Saal konnte nicht gespeichert werden. Deine Eingaben bleiben erhalten.',
} as const;
export const LADEFEHLER = { technisch: 'Die Säle konnten nicht geladen werden.' } as const;
export const UMBAUHINWEIS =
  'Schon freigegebene Vorstellungen in diesem Saal werden ab dem ersten Tag abgesetzt und verkaufte Kinokarten erstattet. Das lässt sich nicht rückgängig machen.';
