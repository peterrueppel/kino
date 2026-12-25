import { expect } from '@playwright/test';
import { Given, Then } from './test';

/** Fehlertexte laut konzeption/ux/<kontext>/ux.md und den dort genannten Dateien, jeweils ein eindeutiger Teil. */
const fehlertexte: Record<string, string> = {
  AuftragUnbekannt: 'Zu dieser Auftragsnummer gibt es keine Kinokarten.',
  BarerstattungNurAnDerKasse: 'Bar bezahlte Kinokarten werden nur an der Kasse erstattet.',
  BeginnAusserhalbDerKinowoche: 'Der Beginn liegt außerhalb dieser Kinowoche.',
  BeginnNichtInDerZukunft: 'Der Beginn muss in der Zukunft liegen.',
  FalscheVorstellung: 'Kein Zutritt: Diese Kinokarte gilt für eine andere Vorstellung.',
  FilmOderTitelFehlt: 'Eine Filmvorstellung braucht einen Film.',
  FilmtitelFehlt: 'Der Titel fehlt.',
  KartenpreisFehlt: 'Gib den Kartenpreis an.',
  KeinEinlass: 'Kein Zutritt: Für diese Vorstellung ist gerade kein Einlass.',
  KinokarteBereitsEntwertet: 'Kein Zutritt: Diese Kinokarte wurde schon gescannt.',
  KinokarteGesperrt: 'Kein Zutritt: Diese Kinokarte wurde zurückgegeben.',
  KinokarteUnbekannt: 'Kein Zutritt: Diese Kinokarte gibt es nicht.',
  KinowocheBeginntNichtAmDonnerstag: 'Eine Kinowoche beginnt am Donnerstag.',
  KinowocheBereitsAbgerechnet: 'Diese Kinowoche ist schon abgerechnet.',
  KinowocheNichtBeendet: 'Diese Kinowoche ist noch nicht zu Ende.',
  ReservierungAbgelaufen: 'Die Reservierung ist abgelaufen.',
  RueckgabefristAbgelaufen: 'Zurückgeben geht nur, solange es mehr als 1 Stunde bis zum Beginn ist.',
  SaalBelegt: 'Der Saal ist zu dieser Zeit belegt.',
  SaalnameBereitsVergeben: 'Es gibt schon einen Saal mit diesem Namen.',
  SitzplatzBereitsVergeben: 'Mindestens ein Platz ist inzwischen vergeben.',
  UmbauAmSelbenTagVorhanden: 'Für diesen Tag gibt es schon eine Bestuhlung.',
  UngueltigeDauer: 'Die Dauer muss zwischen 1 Minute und 24 Stunden liegen.',
  UngueltigeLaufzeit: 'Die Laufzeit ist ungültig.',
  VorstellungBereitsBegonnen: 'Die Vorstellung hat schon begonnen',
  WochenplanLeer: 'Der Wochenplan ist leer.',
  WochenplanUnbekannt: 'Für diese Kinowoche gibt es noch keinen Wochenplan.',
  ZahlungAbgelehnt: 'Die Zahlung wurde abgelehnt.',
};

Given('es ist der {string}', async ({ kino }, zeit: string) => {
  await kino.stelleUhr(zeit);
});

Then('wird der Vorgang mit {string} abgelehnt', async ({ page }, fehler: string) => {
  const text = fehlertexte[fehler];
  expect(text, `kein Fehlertext für ${fehler}`).toBeDefined();
  await expect(page.getByText(text)).toBeVisible();
});
