import { expect, type Page } from '@playwright/test';
import { FilmeSeite } from '../../seiten/programm/filme';
import { Given, Then, When } from '../test';

/** Fehlertexte laut konzeption/ux/programm/film-anlegen.md */
const fehlertexte: Record<string, string> = {
  FilmtitelFehlt: 'Der Titel fehlt. Gib den Titel des Films ein.',
  UngueltigeLaufzeit: 'Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.',
};

Given('es gibt keine Filme', async () => {
  // Der Bestand ist zu Beginn jedes Szenarios leer, siehe leererBestand in schritte/test.ts.
});

Given(
  'es gibt den Film {string} mit {int} Minuten und {string}',
  async ({ filmAusgangslage }, titel: string, minuten: number, altersfreigabe: string) => {
    filmAusgangslage.film(titel, minuten, altersfreigabe);
  },
);

Given(
  'dem Film {string} ist der Werbespot {string} mit {int} Minuten zugeordnet',
  async ({ filmAusgangslage }, titel: string, werbespot: string, minuten: number) => {
    filmAusgangslage.werbespot(titel, werbespot, minuten);
  },
);

Given(
  'für den Film {string} ist die Verleihvorgabe {string} erfasst',
  async ({ filmAusgangslage }, titel: string, verleihvorgabe: string) => {
    filmAusgangslage.verleihvorgabe(titel, verleihvorgabe);
  },
);

When(
  'der Kinomanager den Film {string} mit {int} Minuten und {string} anlegt',
  async ({ page, filmAusgangslage }, titel: string, minuten: number, altersfreigabe: string) => {
    await filmAusgangslage.anlegen();
    await new FilmeSeite(page).filmAnlegen(titel, minuten, altersfreigabe);
  },
);

When('der Kinomanager die Filme zur Planung ansieht', async ({ page, filmAusgangslage }) => {
  await filmAusgangslage.anlegen();
  await new FilmeSeite(page).oeffnen();
});

Then('gibt es den Film {string}', async ({ page }, titel: string) => {
  const seite = new FilmeSeite(page);
  await expect(seite.meldung).toHaveText(`Film „${titel}“ wurde angelegt.`);
  await expect(seite.titel).toHaveText([titel]);
});

Then('wird das Anlegen mit {string} abgelehnt', async ({ page }, fehler: string) => {
  const text = fehlertexte[fehler];
  expect(text, `kein Fehlertext für ${fehler}`).toBeDefined();
  await expect(new FilmeSeite(page).dialog.getByText(text)).toBeVisible();
});

Then('sieht er keine Filme', async ({ page }) => {
  const seite = new FilmeSeite(page);
  await expect(seite.leer).toBeVisible();
  await expect(seite.liste).toHaveCount(0);
});

Then(
  'hat der Film {string} eine Laufzeit von {int} Minuten und die Altersfreigabe {string}',
  async ({ page }, titel: string, minuten: number, altersfreigabe: string) => {
    const seite = new FilmeSeite(page);
    await expect(await seite.zelle(titel, 'Laufzeit')).toHaveText(`${minuten} Min.`);
    await expect(await seite.zelle(titel, 'Altersfreigabe')).toHaveText(
      altersfreigabe.replace('FSK', 'FSK '),
    );
  },
);

const dauertAlsFilmvorstellung = async (
  { page }: { page: Page },
  titel: string,
  minuten: number,
) => {
  const zelle = await new FilmeSeite(page).zelle(titel, 'Dauer als Filmvorstellung');
  await expect(zelle).toHaveText(`${minuten} Min.`);
};
Then('dauert der Film {string} als Filmvorstellung {int} Minuten', dauertAlsFilmvorstellung);
Then('der Film {string} dauert als Filmvorstellung {int} Minuten', dauertAlsFilmvorstellung);

Then(
  'der Film {string} hat keine Werbung und keine Verleihvorgaben',
  async ({ page }, titel: string) => {
    const seite = new FilmeSeite(page);
    await expect(await seite.zelle(titel, 'Verleihvorgaben und Werbung')).toHaveText('keine');
    await expect(seite.aufklappknopf(titel)).toHaveCount(0);
  },
);

Then(
  'der Film {string} hat den Werbespot {string} mit {int} Minuten',
  async ({ page }, titel: string, werbespot: string, minuten: number) => {
    const seite = new FilmeSeite(page);
    await expect(seite.aufklappknopf(titel)).toHaveAccessibleName(/\b1 Werbespot\b/);
    await seite.aufklappen(titel);
    await expect(seite.einzelheit(`${werbespot}, ${minuten} Min.`)).toBeVisible();
  },
);

Then(
  'der Film {string} hat die Verleihvorgabe {string}',
  async ({ page }, titel: string, verleihvorgabe: string) => {
    const seite = new FilmeSeite(page);
    await expect(seite.aufklappknopf(titel)).toHaveAccessibleName(/\b1 Verleihvorgabe\b/);
    await seite.aufklappen(titel);
    await expect(seite.einzelheit(verleihvorgabe)).toBeVisible();
  },
);

Then(
  'sieht er die Filme in der Reihenfolge {string}, {string}',
  async ({ page }, erster: string, zweiter: string) => {
    await expect(new FilmeSeite(page).titel).toHaveText([erster, zweiter]);
  },
);

Then(
  'sieht er {int} Filme mit dem Titel {string}',
  async ({ page }, anzahl: number, titel: string) => {
    await expect(new FilmeSeite(page).zeile(titel)).toHaveCount(anzahl);
  },
);
