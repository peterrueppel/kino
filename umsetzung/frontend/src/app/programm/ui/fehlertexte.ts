/** Texte aus konzeption/ux/programm/, Abschnitte „Fehler“ und „Zustände“ der Operationen. */
export const FEHLERTEXTE = {
  FilmtitelFehlt: 'Der Titel fehlt. Gib den Titel des Films ein.',
  UngueltigeLaufzeit: 'Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.',
  laufzeitKeineGanzeZahl: 'Gib die Laufzeit in ganzen Minuten ein.',
  altersfreigabeFehlt: 'Wähle eine Altersfreigabe.',
  technisch: 'Der Film konnte nicht angelegt werden. Deine Eingaben bleiben erhalten.',
  filmeLadenGescheitert: 'Die Filme konnten nicht geladen werden.',
} as const;

export const FILM_BEARBEITEN_FEHLER = {
  FilmtitelFehlt: FEHLERTEXTE.FilmtitelFehlt,
  UngueltigeLaufzeit: FEHLERTEXTE.UngueltigeLaufzeit,
  laufzeitKeineGanzeZahl: FEHLERTEXTE.laufzeitKeineGanzeZahl,
  filmplakatUngueltig:
    'Die Adresse des Filmplakats muss vollständig sein und mit https:// beginnen.',
  verleihvorgabeFehlt: 'Gib die Verleihvorgabe ein.',
  WerbespotTitelFehlt: 'Gib den Titel ein.',
  WerbespotDauerFehlt: 'Mindestens 1 Sekunde.',
  Eingabe: 'Jeder Werbespot braucht einen Titel und eine Dauer von mindestens 1 Sekunde.',
  technisch: 'Die Änderung konnte nicht gespeichert werden. Deine Eingaben bleiben erhalten.',
} as const;

/** Bestätigung je Abschnitt des Dialogs. */
export const FILM_GESPEICHERT = {
  angaben: 'Die Angaben sind gespeichert.',
  filmplakat: 'Das Filmplakat ist gespeichert.',
  verleihvorgabe: 'Die Verleihvorgabe ist ergänzt.',
  werbung: 'Die Werbung ist gespeichert.',
} as const;

export type Abschnitt = keyof typeof FILM_GESPEICHERT;

export const PLANUNG_FEHLER = {
  WochenplanBereitsFreigegeben: 'Der Wochenplan ist inzwischen freigegeben. Lade die Seite neu.',
  WochenplanNichtFreigegeben: 'Der Wochenplan ist noch nicht freigegeben.',
  WochenplanExistiertBereits:
    'Für diese Kinowoche gibt es schon einen Wochenplan. Lade die Seite neu.',
  WochenplanLeer: 'Der Wochenplan ist leer. Plane zuerst eine Vorstellung.',
  FilmOderTitelFehlt:
    'Wähle einen Film oder gib Titel und Dauer an. Eine Filmvorstellung braucht einen Film.',
  FilmUndTitelAngegeben:
    'Gib entweder einen Film oder einen eigenen Titel mit Dauer an, nicht beides.',
  FilmUnbekannt: 'Diesen Film gibt es nicht mehr.',
  SaalUnbekannt: 'Diesen Saal gibt es nicht.',
  SaalAmTagNichtVerfuegbar: 'Der Saal ist an diesem Tag nicht verfügbar.',
  BeginnAusserhalbDerKinowoche: 'Der Beginn liegt außerhalb dieser Kinowoche.',
  BeginnNichtInDerZukunft: 'Der Beginn muss in der Zukunft liegen.',
  UngueltigeDauer: 'Die Dauer muss zwischen 1 Minute und 24 Stunden liegen.',
  KartenpreisFehlt: 'Gib den Kartenpreis an.',
  KartenpreisUnzulaessig: 'Geschlossene Veranstaltungen haben keinen Kartenpreis.',
  SaalBelegt:
    'Der Saal ist zu dieser Zeit belegt. Zwischen zwei Vorstellungen liegen 20 Minuten Reinigungspause.',
  KeinErsatzMoeglich: 'Es ist kein weiterer Ersatz möglich.',
  VorstellungUnbekannt: 'Diese Vorstellung gibt es nicht mehr. Lade die Seite neu.',
  VorstellungBereitsAbgesetzt: 'Die Vorstellung ist schon abgesetzt.',
  VorstellungBereitsBegonnen:
    'Die Vorstellung hat schon begonnen und kann nicht mehr abgesetzt werden.',
  FilmFehlt: 'Eine Filmvorstellung braucht einen Film.',
  TitelFehlt: 'Gib einen Titel an oder wähle einen Film.',
  DauerFehlt: 'Gib die Dauer in ganzen Minuten an.',
  TagFehlt: 'Wähle einen Tag.',
  UhrzeitFehlt: 'Gib die Uhrzeit an.',
  SaalFehlt: 'Wähle einen Saal.',
  technisch: 'Das hat nicht geklappt. Deine Eingaben bleiben erhalten, versuche es noch einmal.',
} as const;

/** Für Freigeben, Absetzen, Entfernen und Anlegen: Dort gibt es keine Eingaben. */
export const PLANUNG_FEHLER_OHNE_EINGABEN = {
  ...PLANUNG_FEHLER,
  technisch: 'Das hat nicht geklappt. Versuche es noch einmal.',
} as const;

export const AUSWAHL_LADEFEHLER = {
  technisch: 'Filme oder Säle konnten nicht geladen werden.',
} as const;

export const PLAN_LADEFEHLER = {
  technisch: 'Der Wochenplan konnte nicht geladen werden.',
} as const;
