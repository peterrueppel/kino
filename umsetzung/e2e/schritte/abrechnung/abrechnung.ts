import { expect } from '@playwright/test';
import { mitAngehaltenerAntwort } from '../../seiten/angehalten';
import { isoTag } from '../../zeit';
import { Given, Then, When } from '../test';
import { oeffneAls } from '../../seiten/anmeldung';

const KARTENPREIS = '11.00';

Given(
  'abgerechnet wird {string} am {string} mit {int} Plätzen',
  async ({ kino }, titel: string, beginn: string, plaetze: number) => {
    await kino.inDenVerkauf(titel, beginn, 1, plaetze, KARTENPREIS);
  },
);
Given(
  'für {string} sind {int} Kinokarten zu {string} Euro verkauft',
  async ({ kino }, _titel: string, anzahl: number, preis: string) => {
    expect(preis).toBe(KARTENPREIS);
    await kino.kaufen(Array.from({ length: anzahl }, (_, i) => ({ reihe: '1', nummer: i + 1 })));
  },
);
Given('{string} ist abgesetzt', async ({ kino }) => {
  await kino.absetzen();
});
Given('die Kinowoche ab {string} ist schon abgerechnet', async ({ kino }, ab: string) => {
  await kino.abrechnen(ab);
});

/** Seiten Auslastung und Wochenabrechnung (konzeption/ux/abrechnung/ux.md). */
When(
  'der Kinomanager die Auslastung vom {string} bis {string} ansieht',
  async ({ page }, von: string, bis: string) => {
    await oeffneAls(page, 'kinomanager', '/abrechnung/auslastung');
    await page.getByLabel('Von').fill(isoTag(von));
    await page.getByLabel('Bis').fill(isoTag(bis));
    const laedt = page.getByText('Auslastung wird geladen');
    await mitAngehaltenerAntwort(
      page,
      `von=${isoTag(von)}&bis=${isoTag(bis)}`,
      () => page.getByRole('button', { name: 'Anzeigen' }).click(),
      { sichtbar: laedt },
    );
    await expect(laedt).toBeHidden();
  },
);
When('der Kinoadmin die Kinowoche ab {string} abrechnet', async ({ page }, ab: string) => {
  await oeffneAls(page, 'kinoadmin', '/abrechnung/wochenabrechnung');
  await page.getByLabel('Erster Tag der Kinowoche').fill(isoTag(ab));
  await page.getByRole('button', { name: 'Abrechnen', exact: true }).click();
  // Einen falschen Tag lehnt die Seite schon vor der Rückfrage ab.
  const bestaetigen = page.getByRole('button', { name: 'Verbindlich abrechnen' });
  await expect(bestaetigen.or(page.locator('mat-error'))).toBeVisible();
  if (await bestaetigen.isVisible()) {
    await bestaetigen.click();
  }
});

Then(
  'hat {string} {int} verkaufte Kinokarten, {string} Euro Einnahmen und {string} Prozent Auslastung',
  async ({ page }, titel: string, anzahl: number, einnahmen: string, prozent: string) => {
    const zeile = page
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: titel }) });
    await expect(zeile.getByRole('cell')).toHaveText([
      /./,
      String(anzahl),
      /^\d+$/,
      `${prozent.replace('.', ',')} %`,
      `${einnahmen.replace('.', ',')} €`,
    ]);
  },
);
Then('ist {string} in der Auslastung als abgesetzt gekennzeichnet', async ({ page }, titel: string) => {
  await expect(page.getByRole('rowheader', { name: `${titel} Abgesetzt` })).toBeVisible();
});
Then('zeigt die Auslastung keine Vorstellungen', async ({ page }) => {
  await expect(page.getByText('In diesem Zeitraum gibt es keine Vorstellungen.')).toBeVisible();
});
Then('ist die Kinowoche ab {string} abgerechnet', async ({ page }, ab: string) => {
  await expect(page.getByText(`Die Kinowoche ab ${ab} ist abgerechnet.`)).toBeVisible();
});
