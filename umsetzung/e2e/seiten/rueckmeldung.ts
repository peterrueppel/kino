import { expect, type Page } from '@playwright/test';

/** Wartet, bis die Seite einen Vorgang bestätigt oder ablehnt. Was davon richtig ist, prüft der Dann-Schritt. */
export async function rueckmeldung(page: Page): Promise<void> {
  const bestaetigung = page.getByRole('status').filter({ hasText: /\S/ });
  await expect(bestaetigung.or(page.getByRole('alert')).first()).toBeVisible();
}
