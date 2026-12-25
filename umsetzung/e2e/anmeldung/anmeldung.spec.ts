import { expect, type Page } from '@playwright/test';
import { anmelden, PASSWORT } from '../seiten/anmeldung';
import { test } from '../schritte/test';

/** Anmeldung laut konzeption/ux/anmeldung/ux.md. Die Szenarien der Stories öffnen ihre Seiten mit der passenden Rolle. */
async function melde(page: Page, name: string, passwort: string): Promise<void> {
  await page.getByLabel('Benutzername').fill(name);
  await page.getByLabel('Passwort').fill(passwort);
  await page.getByRole('button', { name: 'Anmelden' }).click();
}
const ueberschrift = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });

test('Vom Anmelden bis zum Abmelden', async ({ page }) => {
  await page.goto('/programm/filme');
  await expect(ueberschrift(page, 'Anmelden')).toBeVisible();
  await melde(page, 'kinomanager', 'falsch');
  await expect(page.getByRole('alert')).toHaveText('Benutzername oder Passwort ist falsch.');
  await expect(page.getByLabel('Passwort')).toBeFocused();

  await melde(page, 'kinomanager', PASSWORT);
  await expect(ueberschrift(page, 'Filme')).toBeVisible();
  await expect(page).toHaveURL('/programm/filme');
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText([
    'Wochenplanung',
    'Filme',
    'Auslastung',
    'Ablaufpläne',
  ]);

  // Die Rollen stehen nur im Dialog zum Benutzer
  const benutzer = page.getByRole('button', { name: 'kinomanager' });
  const dialog = page.getByRole('dialog', { name: 'Angemeldet als kinomanager' });
  await expect(page.getByText('Deine Rolle')).toBeHidden();
  await benutzer.click();
  await expect(dialog.getByRole('listitem')).toHaveText(['Kinomanager']);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(benutzer).toBeFocused();

  // Neuladen und Seiten einer anderen Rolle
  await page.goto('/saalverwaltung/saele');
  await expect(page.getByRole('alert')).toContainText('Diese Seite gehört nicht zu deinen Aufgaben.');
  await page.getByRole('link', { name: 'Zu „Wochenplanung“' }).click();
  await expect(ueberschrift(page, 'Wochenplanung')).toBeVisible();

  await page.getByRole('button', { name: 'Abmelden' }).click();
  await expect(ueberschrift(page, 'Anmelden')).toBeVisible();
  await page.goto('/programm/filme');
  await expect(ueberschrift(page, 'Anmelden')).toBeVisible();
  // Ohne Neuladen gleich weiter: das Token gegen untergeschobene Anfragen ist wieder da
  await melde(page, 'kinomanager', PASSWORT);
  await expect(ueberschrift(page, 'Filme')).toBeVisible();
});

test('Der Benutzer admin darf alles', async ({ page }) => {
  await page.goto('/anmelden');
  await melde(page, 'admin', PASSWORT);
  await expect(ueberschrift(page, 'Wochenplanung')).toBeVisible();
  const seiten = page.getByRole('navigation').getByRole('link');
  await expect(seiten).toHaveText([
    'Wochenplanung',
    'Filme',
    'Auslastung',
    'Säle',
    'Wochenabrechnung',
    'Kasse',
    'Kinokarten zurücknehmen',
    'Einlass',
    'Ablaufpläne',
  ]);
  for (const adresse of await seiten.evaluateAll((a) => a.map((e) => e.getAttribute('href')!))) {
    const abgelehnt: number[] = [];
    page.on('response', (r) => [401, 403].includes(r.status()) && abgelehnt.push(r.status()));
    await page.goto(adresse, { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(new RegExp(`${adresse}($|\\?)`));
    expect(abgelehnt, adresse).toEqual([]);
  }
});

test('Schichtwechsel ohne Neuladen', async ({ page }) => {
  await page.goto('/anmelden');
  await melde(page, 'kasse', PASSWORT);
  await expect(page).toHaveURL(/\/kartenverkauf\/kasse$/);
  await page.getByRole('button', { name: 'Abmelden' }).click();
  await melde(page, 'einlass', PASSWORT);
  await expect(page).toHaveURL('/saalbetrieb/einlass');
});

test('Nach abgelaufener Anmeldung geht es auf derselben Seite weiter', async ({ page }) => {
  await page.goto('/saalverwaltung/saele');
  await melde(page, 'kinoadmin', PASSWORT);
  await page.getByRole('button', { name: 'Neuer Saal' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill('Saal 9');
  await dialog.getByLabel('Erster Tag').fill('2027-01-01');
  await dialog.getByLabel('Plätze').fill('5');
  await page.context().clearCookies({ name: 'JSESSIONID' });
  await dialog.getByRole('button', { name: 'Saal einrichten' }).click();

  await expect(page.getByText('Deine Anmeldung ist abgelaufen.')).toBeVisible();
  await melde(page, 'kinoadmin', PASSWORT);
  await expect(ueberschrift(page, 'Säle')).toBeVisible();
  await expect(page.getByText('Saal 9')).toHaveCount(0);
});

test('Jede Anmeldung bekommt eine neue Sitzung', async ({ page }) => {
  const sitzung = async () =>
    (await page.context().cookies()).find((cookie) => cookie.name === 'JSESSIONID');
  await anmelden(page.request, 'kasse');
  const erste = await sitzung();
  await anmelden(page.request, 'einlass');
  const zweite = await sitzung();
  expect(zweite?.value).not.toBe(erste?.value);
  expect(zweite).toMatchObject({ httpOnly: true, sameSite: 'Strict' });
});

test('Nach fünf Fehlversuchen heißt es warten', async ({ page }) => {
  await page.goto('/anmelden');
  // Eigener Name, damit kein anderer Test ausgesperrt ist
  for (let versuch = 1; versuch <= 5; versuch++) {
    const antwort = page.waitForResponse((a) => a.request().method() === 'POST');
    await melde(page, 'niemand', 'falsch');
    expect((await antwort).status()).toBe(401);
    await expect(page.getByLabel('Passwort')).toHaveValue('');
  }
  await melde(page, 'niemand', 'falsch');
  await expect(page.getByRole('alert')).toContainText('Zu viele Fehlversuche. Warte eine Minute');
});

test('Kinobesucher beginnen beim Wochenplan und sehen keinen Weg zur Anmeldung', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/programm/wochenplan');
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText([
    'Wochenplan',
    'Meine Kinokarten',
  ]);
  await expect(page.getByText('Anmelden')).toHaveCount(0);
});
