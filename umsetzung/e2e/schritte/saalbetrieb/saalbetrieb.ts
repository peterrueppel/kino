import { expect, type Page } from '@playwright/test';
import { mitAngehaltenerAntwort } from '../../seiten/angehalten';
import { isoTag } from '../../zeit';
import { Given, Then, When } from '../test';
import { oeffneAls } from '../../seiten/anmeldung';

const EISVERKAUF_LAUT_MODELL = 10;

Given(
  'im Ablauf von {string} steht {string} am {string} mit {int} Minuten Werbung, {int} Minuten Eisverkauf und {int} Minuten Film',
  async (
    { saalbetrieb },
    saal: string,
    titel: string,
    beginn: string,
    werbung: number,
    eisverkauf: number,
    film: number,
  ) => {
    expect(eisverkauf).toBe(EISVERKAUF_LAUT_MODELL);
    saalbetrieb.film(saal, titel, beginn, werbung, film);
  },
);
Given(
  'im Ablauf von {string} steht das Konzert {string} am {string} mit {int} Minuten',
  async ({ saalbetrieb }, saal: string, titel: string, beginn: string, minuten: number) => {
    saalbetrieb.konzert(saal, titel, beginn, minuten);
  },
);
Given(
  'für {string} am {string} ist eine Kinokarte ausgestellt',
  async ({ saalbetrieb, kino }, titel: string, beginn: string) => {
    saalbetrieb.film('Saal 1', titel, beginn, 16, 154);
    saalbetrieb.nachDerFreigabe(() => kino.kaufen([{ reihe: '2', nummer: 1 }]));
  },
);
Given('am selben Tag läuft auch {string}', async ({ saalbetrieb }, titel: string) => {
  saalbetrieb.konzert('Saal 2', titel, saalbetrieb.tag, 120);
});
Given('die Kinokarte ist schon entwertet', async ({ saalbetrieb, kino }) => {
  saalbetrieb.nachDerFreigabe(() => kino.entwerten());
});
Given('die ausgestellte Kinokarte wurde zurückgegeben', async ({ saalbetrieb, kino }) => {
  saalbetrieb.nachDerFreigabe(() => kino.zurueckgeben());
});

/** Seite Ablaufpläne (konzeption/ux/saalbetrieb/ux.md). */
async function ablaufplaeneOeffnen(page: Page, tag: string): Promise<void> {
  await oeffneAls(page, 'kasse', '/saalbetrieb/ablaufplaene');
  await mitAngehaltenerAntwort(
    page,
    `gesamtablaufplan-anzeigen?tag=${isoTag(tag)}`,
    () => page.getByLabel('Tag', { exact: true }).fill(isoTag(tag)),
    { verborgen: page.getByText('An diesem Tag gibt es keine Vorstellungen.') },
  );
}

/** Seite Einlass. Der Scanner tippt die Kartennummer und schließt mit der Eingabetaste ab. */
async function scannen(
  page: Page,
  tag: string,
  titel: string,
  kartennummer: string,
): Promise<void> {
  await oeffneAls(page, 'einlass', '/saalbetrieb/einlass');
  await page.getByLabel('Tag', { exact: true }).fill(isoTag(tag));
  const vorstellung = page.getByLabel('Vorstellung');
  const id = await vorstellung.locator('option', { hasText: titel }).getAttribute('value');
  await vorstellung.selectOption(id);
  await page.keyboard.type(kartennummer);
  await page.keyboard.press('Enter');
}

When(
  'der Betriebsmitarbeiter den Tagesablaufplan von {string} für den {string} ansieht',
  async ({ page, saalbetrieb }, saal: string, tag: string) => {
    await saalbetrieb.herstellen();
    await ablaufplaeneOeffnen(page, tag);
    await page.getByLabel('Saal', { exact: true }).selectOption({ label: saal });
  },
);
When(
  'der Betriebsmitarbeiter den Gesamtablaufplan für den {string} ansieht',
  async ({ page, saalbetrieb }, tag: string) => {
    await saalbetrieb.herstellen();
    await ablaufplaeneOeffnen(page, tag);
  },
);
When(
  'der Einlasser die Kinokarte für {string} scannt',
  async ({ page, saalbetrieb, kino }, titel: string) => {
    await saalbetrieb.herstellen();
    const [kartennummer] = await kino.kartennummern();
    await scannen(page, saalbetrieb.tag, titel, kartennummer);
  },
);
When(
  'der Einlasser für {string} den Code {string} scannt',
  async ({ page, saalbetrieb }, titel: string, code: string) => {
    await saalbetrieb.herstellen();
    await scannen(page, saalbetrieb.tag, titel, code);
  },
);

const ablaufpunkt = (page: Page, bezeichnung: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader').getByText(bezeichnung, { exact: true }) });

Then(
  'beginnt im Ablaufplan {string} um {string}',
  async ({ page }, bezeichnung: string, uhrzeit: string) => {
    await expect(ablaufpunkt(page, bezeichnung).getByRole('cell').first()).toHaveText(uhrzeit);
  },
);
Then('zeigt der Gesamtablaufplan die Säle {string}', async ({ page }, saele: string) => {
  const erwartet = saele.split(', ').filter(Boolean);
  if (erwartet.length === 0) {
    await expect(page.getByText('An diesem Tag gibt es keine Vorstellungen.')).toBeVisible();
  }
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(erwartet);
});
Then('ist {string} als Sonderveranstaltung markiert', async ({ page }, titel: string) => {
  await expect(ablaufpunkt(page, titel).getByText('Sonderveranstaltung')).toBeVisible();
});
Then('erhält der Kinobesucher Zutritt', async ({ page, kino }) => {
  const [kartennummer] = await kino.kartennummern();
  await expect(page.getByRole('status')).toHaveText(`Zutritt Kinokarte ${kartennummer}`);
});
