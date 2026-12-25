import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Hält die Antwort auf eine Abfrage an, bis die Seite das alte Ergebnis nicht mehr zeigt. Sonst könnte eine Prüfung noch
 * den Text der vorigen Abfrage treffen und auch bei falschem Verhalten grün sein.
 */
export async function mitAngehaltenerAntwort(
  page: Page,
  abfrage: string,
  ausloesen: () => Promise<void>,
  waehrendDesLadens: { sichtbar: Locator } | { verborgen: Locator },
): Promise<void> {
  let weiter = (): void => undefined;
  const angehalten = new Promise<void>((fertig) => (weiter = fertig));
  const passt = (url: URL) => url.href.includes(abfrage);
  await page.route(passt, async (route) => {
    await angehalten;
    await route.continue();
  });
  try {
    const anfrage = page.waitForRequest((r) => r.url().includes(abfrage));
    await ausloesen();
    await anfrage;
    if ('sichtbar' in waehrendDesLadens) await expect(waehrendDesLadens.sichtbar).toBeVisible();
    else await expect(waehrendDesLadens.verborgen).toBeHidden();
  } finally {
    weiter();
  }
}
