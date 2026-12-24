import { expect } from '@playwright/test';
import { FilmeSeite } from '../../seiten/programm/filme';
import { Then, When } from '../test';

/** Fehlertexte laut konzeption/ux/programm/film-anlegen.md */
const fehlertexte: Record<string, string> = {
  FilmtitelFehlt: 'Der Titel fehlt. Gib den Titel des Films ein.',
  UngueltigeLaufzeit: 'Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.',
};

When(
  'der Kinomanager den Film {string} mit {int} Minuten und {string} anlegt',
  async ({ page }, titel: string, minuten: number, altersfreigabe: string) => {
    await new FilmeSeite(page).filmAnlegen(titel, minuten, altersfreigabe);
  },
);

Then('gibt es den Film {string}', async ({ page }, titel: string) => {
  // Solange es die Filmliste nicht gibt, besteht der Erfolg aus der Meldung.
  await expect(new FilmeSeite(page).meldung).toHaveText(`Film „${titel}“ wurde angelegt.`);
});

Then('wird das Anlegen mit {string} abgelehnt', async ({ page }, fehler: string) => {
  const text = fehlertexte[fehler];
  expect(text, `kein Fehlertext für ${fehler}`).toBeDefined();
  await expect(new FilmeSeite(page).dialog.getByText(text)).toBeVisible();
});
