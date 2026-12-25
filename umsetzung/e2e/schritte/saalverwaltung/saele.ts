import { expect, type Page } from '@playwright/test';
import { isoTag } from '../../zeit';
import { Given, Then, When } from '../test';
import { oeffneAls } from '../../seiten/anmeldung';

/** Seite Säle (konzeption/ux/saalverwaltung/ux.md). */
const oeffnen = (page: Page) => oeffneAls(page, 'kinoadmin', '/saalverwaltung/saele');

Given(
  'der Saal {string} ist mit {int} Reihen zu {int} Plätzen ab {string} eingerichtet',
  async ({ kino }, name: string, reihen: number, plaetze: number, ab: string) => {
    await kino.saalEinrichten(name, reihen, plaetze, ab);
  },
);

When(
  'der Kinoadmin den Saal {string} mit {int} Reihen zu {int} Plätzen ab {string} einrichtet',
  async ({ page }, name: string, reihen: number, plaetze: number, ab: string) => {
    await oeffnen(page);
    await page.getByRole('button', { name: 'Neuer Saal' }).click();
    const dialog = page.getByRole('dialog', { name: 'Neuer Saal' });
    await dialog.getByLabel('Name').fill(name);
    await dialog.getByLabel('Erster Tag').fill(isoTag(ab));
    await dialog.getByLabel('Plätze').fill(String(plaetze));
    for (let reihe = 2; reihe <= reihen; reihe++) {
      await dialog.getByRole('button', { name: 'Reihe hinzufügen' }).click();
    }
    await dialog.getByRole('button', { name: 'Saal einrichten' }).click();
  },
);
When(
  'der Kinoadmin den Saal {string} ab {string} auf die Reihen {int} bis {int} zu {int} Plätzen umbaut',
  async ({ page }, name: string, ab: string, erste: number, letzte: number, plaetze: number) => {
    await oeffnen(page);
    await page.getByRole('button', { name: `${name} umbauen` }).click();
    const dialog = page.getByRole('dialog', { name: `${name} umbauen` });
    await dialog.getByLabel('Erster Tag').fill(isoTag(ab));
    // Der Dialog beginnt mit den bisherigen Reihen 1 bis letzte.
    for (let reihe = 1; reihe < erste; reihe++) {
      await dialog.getByRole('button', { name: `Reihe ${reihe} entfernen`, exact: true }).click();
    }
    const felder = dialog.getByLabel('Plätze');
    await expect(felder).toHaveCount(letzte - erste + 1);
    for (const feld of await felder.all()) await feld.fill(String(plaetze));
    await dialog.getByRole('button', { name: 'Umbau speichern' }).click();
  },
);
When('der Kinoadmin die Säle ansieht', async ({ page }) => {
  await oeffnen(page);
});

Then('sieht er die eingerichteten Säle {string}', async ({ page }, saele: string) => {
  const erwartet = saele.split(', ').filter(Boolean);
  if (erwartet.length === 0)
    await expect(page.getByText('Noch keine Säle eingerichtet.')).toBeVisible();
  await expect(page.getByRole('rowheader')).toHaveText(erwartet);
});
Then(
  'hat der Saal {string} ab {string} eine Bestuhlung mit {int} Reihen und {int} Plätzen',
  async ({ page }, name: string, ab: string, reihen: number, plaetze: number) => {
    const zeile = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name }) });
    await expect(zeile.getByText(`ab ${ab}: ${reihen} Reihen, ${plaetze} Plätze`)).toBeVisible();
  },
);
