import { expect, type Page } from '@playwright/test';
import { mitAngehaltenerAntwort } from '../../seiten/angehalten';
import { isoTag } from '../../zeit';
import { Given, Then, When } from '../test';
import { oeffneAls } from '../../seiten/anmeldung';
import type { Kino } from '../kino';
import type { SaalbetriebAusgangslage } from './ausgangslage';

const EISVERKAUF_LAUT_MODELL = 10;

function ausstellen(
  saalbetrieb: SaalbetriebAusgangslage,
  kino: Kino,
  titel: string,
  beginn: string,
  vorDemFilm: number,
): void {
  saalbetrieb.film('Saal 1', titel, beginn, vorDemFilm - EISVERKAUF_LAUT_MODELL, 154);
  saalbetrieb.nachDerFreigabe(() => kino.kaufen([{ reihe: '2', nummer: 1 }]));
}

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
  async ({ saalbetrieb, kino }, titel: string, beginn: string) =>
    ausstellen(saalbetrieb, kino, titel, beginn, 26),
);
Given(
  'für {string} am {string} mit {int} Minuten Werbung und Eisverkauf ist eine Kinokarte ausgestellt',
  async ({ saalbetrieb, kino }, titel: string, beginn: string, vorDemFilm: number) =>
    ausstellen(saalbetrieb, kino, titel, beginn, vorDemFilm),
);
Given('am selben Tag läuft auch {string}', async ({ saalbetrieb }, titel: string) => {
  saalbetrieb.konzert('Saal 2', titel, saalbetrieb.tag, 120);
});
Given('die Kinokarte ist schon entwertet', async ({ saalbetrieb, kino }) => {
  saalbetrieb.waehrendDesEinlasses(() => kino.entwerten());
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
  titel: string,
  kartennummer: string,
): Promise<void> {
  await oeffneAls(page, 'einlass', '/saalbetrieb/einlass');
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
    await scannen(page, titel, kartennummer);
  },
);
When(
  'der Einlasser für {string} den Code {string} scannt',
  async ({ page, saalbetrieb }, titel: string, code: string) => {
    await saalbetrieb.herstellen();
    await scannen(page, titel, code);
  },
);

When('der Einlasser den Einlass ansieht', async ({ page, saalbetrieb }) => {
  await saalbetrieb.herstellen();
  await oeffneAls(page, 'einlass', '/saalbetrieb/einlass');
});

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
Then('ist gerade Einlass für {string}', async ({ page }, titel: string) => {
  const auswahl = page.getByLabel('Vorstellung').locator('option');
  await expect(auswahl).toHaveText(['Bitte wählen', new RegExp(titel)]);
  // Ist nur eine möglich, ist sie schon gewählt.
  await expect(auswahl.nth(1)).toHaveJSProperty('selected', true);
});
Then(
  'beginnt der nächste Einlass um {string} für {string}',
  async ({ page }, uhrzeit: string, titel: string) => {
    await expect(
      page.getByText(`Gerade ist kein Einlass. Der nächste beginnt um ${uhrzeit} Uhr für ${titel},`),
    ).toBeVisible();
  },
);
