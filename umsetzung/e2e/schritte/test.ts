import { createBdd, test as basis } from 'playwright-bdd';
import { zuschauen } from '../zuschauen';
import { FilmAusgangslage } from './programm/film-ausgangslage';

interface Szenario {
  leererBestand: void;
  stehenBleiben: void;
  filmAusgangslage: FilmAusgangslage;
}

export const test = basis.extend<Szenario>({
  leererBestand: [
    async ({ request }, use) => {
      const antwort = await request.post('http://localhost:18080/test/reset');
      if (!antwort.ok()) throw new Error(`Zurücksetzen fehlgeschlagen: ${antwort.status()}`);
      await use();
    },
    { auto: true },
  ],
  // Nur zum Zuschauen: Das Ergebnis bleibt am Ende jedes Szenarios kurz sichtbar.
  // Bewusste Ausnahme vom Verbot fester Wartezeiten, keine Prüfung hängt davon ab.
  stehenBleiben: [
    async ({ page }, use) => {
      await use();
      if (zuschauen) await page.waitForTimeout(2_500);
    },
    { auto: true },
  ],
  filmAusgangslage: async ({ request }, use) => {
    await use(new FilmAusgangslage(request));
  },
});

export const { Given, When, Then } = createBdd(test);
