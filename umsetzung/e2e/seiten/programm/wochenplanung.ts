import { type Locator, type Page } from '@playwright/test';
import { isoTag, tagLang } from '../../zeit';
import { rueckmeldung } from '../rueckmeldung';
import { oeffneAls } from '../anmeldung';

export interface Planung {
  art?: string;
  film?: string;
  titel?: string;
  minuten?: number;
  beginn: string;
  saal: string;
  preis?: string;
}

/** Seite Wochenplanung (konzeption/ux/programm/ux.md). */
export class WochenplanungSeite {
  readonly dialog: Locator;
  readonly vorstellungen: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog');
    this.vorstellungen = page.getByRole('rowheader');
  }

  async oeffnen(tag: string): Promise<void> {
    await oeffneAls(this.page, 'kinomanager', `/programm/wochenplanung?tag=${isoTag(tag)}`);
  }

  async anlegen(): Promise<void> {
    await this.page.getByRole('button', { name: 'Wochenplan anlegen' }).click();
    await rueckmeldung(this.page);
  }

  async planen(knopf: string, planung: Planung): Promise<void> {
    const { dialog } = this;
    await this.page.getByRole('button', { name: knopf }).click();
    await dialog
      .getByLabel('Art', { exact: true })
      .selectOption({ label: planung.art ?? 'Filmvorstellung' });
    if (planung.film)
      await dialog.getByLabel('Film', { exact: true }).selectOption({ label: planung.film });
    if (planung.titel) await dialog.getByLabel('Eigener Titel').fill(planung.titel);
    if (planung.minuten !== undefined) {
      await dialog.getByLabel('Dauer in Minuten').fill(String(planung.minuten));
    }
    await dialog.getByLabel('Tag', { exact: true }).fill(isoTag(planung.beginn));
    await dialog.getByLabel('Uhrzeit').fill(planung.beginn.slice(11));
    await this.saal
      .locator('option', { hasText: `${planung.saal} (` })
      .getAttribute('value')
      .then((id) => this.saal.selectOption(id));
    if (planung.preis) await dialog.getByLabel('Kartenpreis in Euro').fill(planung.preis);
    await dialog.getByRole('button', { name: 'Planen', exact: true }).click();
    await rueckmeldung(this.page);
  }

  async saeleAnsehen(tag: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Vorstellung planen' }).click();
    await this.dialog.getByLabel('Tag', { exact: true }).fill(isoTag(tag));
  }

  get saal(): Locator {
    return this.dialog.getByLabel('Saal', { exact: true });
  }

  async entfernen(beginn: string, saal: string): Promise<void> {
    await this.vorstellung(beginn, saal)
      .getByRole('button', { name: /entfernen$/ })
      .click();
    await rueckmeldung(this.page);
  }

  async absetzen(beginn: string, saal: string): Promise<void> {
    await this.vorstellung(beginn, saal)
      .getByRole('button', { name: /absetzen$/ })
      .click();
    await this.dialog.getByRole('button', { name: 'Verbindlich absetzen' }).click();
    await rueckmeldung(this.page);
  }

  async freigeben(): Promise<void> {
    await this.page.getByRole('button', { name: 'Wochenplan freigeben' }).click();
    await this.dialog.getByRole('button', { name: 'Verbindlich freigeben' }).click();
    await rueckmeldung(this.page);
  }

  /** Zeile der Vorstellung, die zu dieser Zeit in diesem Saal beginnt. */
  vorstellung(beginn: string, saal: string): Locator {
    return this.page
      .getByRole('table', { name: tagLang(beginn) })
      .getByRole('row')
      .filter({ has: this.page.locator('td:nth-child(3)', { hasText: saal }) })
      .filter({ has: this.page.locator('td:nth-child(4)', { hasText: beginn.slice(11) }) });
  }

  zelle(zeile: Locator, spalte: 'Ende' | 'Zustand'): Locator {
    return zeile.getByRole('cell').nth(spalte === 'Ende' ? 3 : 5);
  }
}
