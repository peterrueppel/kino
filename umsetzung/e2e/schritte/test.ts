import { createBdd, test as basis } from 'playwright-bdd';
import { zuschauen } from '../zuschauen';
import { Kino } from './kino';
import { SaalbetriebAusgangslage } from './saalbetrieb/ausgangslage';

interface Szenario {
  kino: Kino;
  saalbetrieb: SaalbetriebAusgangslage;
  stehenBleiben: void;
}

export const test = basis.extend<Szenario>({
  // Jedes Szenario beginnt mit leerem Bestand und gestellter Uhr.
  kino: [
    async ({ request, page }, use) => {
      const kino = new Kino(request, page);
      await kino.zuruecksetzen();
      await use(kino);
    },
    { auto: true },
  ],
  saalbetrieb: async ({ kino }, use) => {
    await use(new SaalbetriebAusgangslage(kino));
  },
  // Nur zum Zuschauen: Das Ergebnis bleibt am Ende jedes Szenarios kurz sichtbar.
  // Bewusste Ausnahme vom Verbot fester Wartezeiten, keine Prüfung hängt davon ab.
  stehenBleiben: [
    async ({ page }, use) => {
      await use();
      if (zuschauen) await page.waitForTimeout(2_500);
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
