import { expect, type Locator, type Page } from '@playwright/test';
import type { Sitzplatz } from '../../schritte/kino';
import { rueckmeldung } from '../rueckmeldung';
import { oeffneAls } from '../anmeldung';

const name = ({ reihe, nummer }: Sitzplatz) => `Reihe ${reihe}, Platz ${nummer}`;

/** Seiten „Kinokarten kaufen“ und „Meine Kinokarten“ (konzeption/ux/kartenverkauf/ux.md), auch an der Kasse. */
export class KaufSeite {
  readonly vorgeschlagen: Locator;
  private readonly weiter: Locator;
  private readonly kinokarten: Locator;

  constructor(private readonly page: Page) {
    this.vorgeschlagen = page.getByRole('button', { pressed: true });
    this.weiter = page.getByRole('button', { name: 'Weiter zum Bezahlen' });
    this.kinokarten = page.getByRole('list', { name: 'Kinokarten' }).getByRole('listitem');
  }

  async oeffnen(vorstellungId: string, bereich: '' | 'kasse/' = ''): Promise<void> {
    await this.oeffne(`/kartenverkauf/${bereich}vorstellung/${vorstellungId}`, bereich);
  }

  /** Kinobesucher kaufen ohne Anmeldung. */
  private async oeffne(adresse: string, bereich: '' | 'kasse/'): Promise<void> {
    if (bereich) await oeffneAls(this.page, 'kasse', adresse);
    else await this.page.goto(adresse);
  }

  async auswaehlen(plaetze: Sitzplatz[]): Promise<void> {
    for (const platz of plaetze) await this.platz(platz, 'frei').click();
  }

  async reservieren(): Promise<void> {
    await this.weiter.click();
    await expect(
      this.page.getByRole('heading', { name: 'Bezahlen' }).or(this.page.getByRole('alert')),
    ).toBeVisible();
  }

  async vorschlagen(anzahl: number): Promise<void> {
    await this.page.getByLabel('Anzahl Plätze').fill(String(anzahl));
    await this.page.getByRole('button', { name: 'Plätze vorschlagen' }).click();
  }

  async onlineBezahlen(email: string): Promise<void> {
    await this.page.getByLabel('E-Mail-Adresse').fill(email);
    await this.page.getByRole('button', { name: 'Jetzt bezahlen' }).click();
    await rueckmeldung(this.page);
  }

  async barKassieren(): Promise<void> {
    await this.page.getByLabel('Zahlungsart').selectOption({ label: 'Bar' });
    await this.page.getByRole('button', { name: 'Kauf abschließen' }).click();
    await rueckmeldung(this.page);
  }

  async abbrechen(): Promise<void> {
    await this.page.getByRole('button', { name: 'Kauf abbrechen' }).click();
    await expect(this.weiter).toBeVisible();
  }

  platz(platz: Sitzplatz, status: string): Locator {
    return this.page.getByRole('button', { name: `${name(platz)}, ${status}`, exact: true });
  }

  mitStatus(status: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^Reihe .*, ${status}$`) });
  }

  async kinokartenSuchen(auftragsnummer: string, bereich: '' | 'kasse/' = ''): Promise<void> {
    await this.oeffne(`/kartenverkauf/${bereich}kinokarten`, bereich);
    await this.page.getByLabel('Auftragsnummer').fill(auftragsnummer);
    await this.page.getByRole('button', { name: 'Anzeigen' }).click();
  }

  async zurueckgeben(platz: Sitzplatz): Promise<void> {
    await this.page.getByRole('button', { name: `Kinokarte ${name(platz)} zurückgeben` }).click();
    await this.page.getByRole('button', { name: 'Verbindlich zurückgeben' }).click();
    await rueckmeldung(this.page);
  }

  kinokarte(platz: Sitzplatz): Locator {
    return this.kinokarten.filter({ has: this.page.getByText(name(platz), { exact: true }) });
  }

  /** Nur gültige Kinokarten haben einen QR-Code. */
  get gueltige(): Locator {
    return this.kinokarten.filter({ has: this.page.getByRole('img', { name: /^QR-Code / }) });
  }

  async erwarteGueltige(plaetze: Sitzplatz[]): Promise<void> {
    await expect(this.gueltige).toHaveCount(plaetze.length);
    for (const platz of plaetze) {
      await expect(this.gueltige.and(this.kinokarte(platz))).toHaveCount(1);
    }
  }
}
