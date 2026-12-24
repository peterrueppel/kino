import { createBdd, test as basis } from 'playwright-bdd';

export const test = basis.extend<{ leererBestand: void }>({
  leererBestand: [
    async ({ request }, use) => {
      const antwort = await request.post('http://localhost:18080/test/reset');
      if (!antwort.ok()) throw new Error(`Zurücksetzen fehlgeschlagen: ${antwort.status()}`);
      await use();
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
