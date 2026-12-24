import type { Locator, Page } from '@playwright/test';

/** Seite Filme (konzeption/ux/programm/ux.md) mit dem Dialog „Neuer Film“. */
export class FilmeSeite {
  readonly dialog: Locator;
  readonly meldung: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Neuer Film' });
    this.meldung = page.getByRole('status');
  }

  async filmAnlegen(titel: string, minuten: number, altersfreigabe: string): Promise<void> {
    await this.page.goto('/programm/filme');
    await this.page.getByRole('button', { name: 'Neuer Film' }).click();
    await this.dialog.getByLabel('Titel').fill(titel);
    await this.dialog.getByLabel('Laufzeit in Minuten').fill(String(minuten));
    await this.dialog
      .getByRole('radio', { name: altersfreigabe.replace('FSK', 'FSK '), exact: true })
      .check();
    await this.dialog.getByRole('button', { name: 'Film anlegen' }).click();
  }
}
