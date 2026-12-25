/** Texte aus konzeption/ux/abrechnung/ux.md. */
export const AUSLASTUNG_FEHLER = {
  TagFehlt: 'Wähle einen Tag.',
  Eingabe: 'Der Zeitraum ist ungültig. Das Ende darf nicht vor dem Beginn liegen.',
  technisch: 'Die Auslastung konnte nicht geladen werden.',
} as const;

export const ABRECHNUNG_FEHLER = {
  KinowocheBeginntNichtAmDonnerstag:
    'Eine Kinowoche beginnt am Donnerstag. Wähle einen Donnerstag.',
  KinowocheNichtBeendet: 'Diese Kinowoche ist noch nicht zu Ende.',
  KinowocheBereitsAbgerechnet: 'Diese Kinowoche ist schon abgerechnet.',
  Eingabe: 'Wähle den ersten Tag der Kinowoche.',
  technisch:
    'Die Wochenabrechnung ist gescheitert, es wurde nichts übergeben. Versuche es noch einmal.',
} as const;
