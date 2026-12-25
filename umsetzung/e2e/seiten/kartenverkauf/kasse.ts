import { expect, type Locator, type Page } from '@playwright/test';
import { oeffneAls } from '../anmeldung';

/** Seite „Kasse: Vorstellung wählen“ (konzeption/ux/kartenverkauf/vorstellungen-zum-verkauf-anzeigen.md). */
export class KasseSeite {
  constructor(private readonly page: Page) {}

  /** Ohne Tag wie über die Navigation. */
  async oeffnen(tag?: string): Promise<void> {
    await oeffneAls(this.page, 'kasse', `/kartenverkauf/kasse${tag ? `?tag=${tag}` : ''}`);
  }

  vorstellung(titel: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('rowheader', { name: titel, exact: true }) });
  }

  verkaufen(titel: string): Locator {
    return this.vorstellung(titel).getByRole('link', { name: /verkaufen$/ });
  }

  async erwarteKeine(): Promise<void> {
    await expect(this.page.getByText('An diesem Tag gibt es keine Vorstellungen')).toBeVisible();
    await expect(this.page.getByRole('table')).toHaveCount(0);
  }
}
