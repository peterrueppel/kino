/** Texte aus konzeption/ux/kartenverkauf/ux.md. */
export const KAUF_FEHLER = {
  SitzplatzBereitsVergeben:
    'Mindestens ein Platz ist inzwischen vergeben. Der Plan ist aktualisiert, wähle bitte neu.',
  SitzplatzUnbekannt: 'Einen der Plätze gibt es nicht. Wähle bitte neu.',
  UngueltigeAnzahlSitzplaetze: 'Wähle 1 bis 10 Plätze.',
  VorstellungNichtBuchbar: 'Für diese Vorstellung werden keine Kinokarten mehr verkauft.',
  ReservierungAbgelaufen: 'Die Reservierung ist abgelaufen. Wähle deine Plätze bitte neu.',
  BarzahlungNurAnDerKasse: 'Bar bezahlen kannst du nur an der Kasse.',
  EmailFehlt: 'Gib deine E-Mail-Adresse ein.',
  ZahlungAbgelehnt:
    'Die Zahlung wurde abgelehnt. Deine Plätze sind noch reserviert, versuche es noch einmal.',
  Eingabe: 'Die E-Mail-Adresse ist ungültig.',
  technisch: 'Das hat nicht geklappt. Versuche es noch einmal.',
} as const;

export const VORSCHLAG_FEHLER = {
  VorstellungUnbekannt: 'Diese Vorstellung gibt es nicht.',
  technisch: 'Es konnten keine Plätze vorgeschlagen werden. Versuche es noch einmal.',
} as const;

export const KASSE_FEHLER = {
  technisch: 'Die Vorstellungen konnten nicht geladen werden.',
} as const;

export const PLAN_FEHLER = {
  VorstellungUnbekannt: 'Diese Vorstellung gibt es nicht.',
  technisch: 'Der Belegungsplan konnte nicht geladen werden.',
} as const;

export const KINOKARTEN_FEHLER = {
  AuftragsnummerFehlt: 'Gib die Auftragsnummer ein.',
  AuftragUnbekannt: 'Zu dieser Auftragsnummer gibt es keine Kinokarten.',
  technisch: 'Die Kinokarten konnten nicht geladen werden.',
} as const;

export const RUECKGABE_FEHLER = {
  AuftragUnbekannt: 'Zu dieser Auftragsnummer gibt es keine Kinokarten.',
  KinokarteNichtGueltig: 'Die Kinokarte ist schon zurückgegeben.',
  RueckgabefristAbgelaufen:
    'Zurückgeben geht nur, solange es mehr als 1 Stunde bis zum Beginn ist.',
  BarerstattungNurAnDerKasse: 'Bar bezahlte Kinokarten werden nur an der Kasse erstattet.',
  technisch: 'Die Rückgabe hat nicht geklappt. Versuche es noch einmal.',
} as const;
