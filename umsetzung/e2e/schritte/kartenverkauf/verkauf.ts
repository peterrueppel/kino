import { expect } from '@playwright/test';
import { KasseSeite } from '../../seiten/kartenverkauf/kasse';
import { KaufSeite } from '../../seiten/kartenverkauf/kauf';
import { plaetze } from '../kino';
import { Given, test, Then, When } from '../test';
import { isoTag } from '../../zeit';

const ZUSTAND: Record<string, string> = {
  FREI: 'frei',
  RESERVIERT: 'reserviert',
  VERKAUFT: 'verkauft',
};

/** Was ein Szenario sich zwischen den Schritten merken muss, getrennt je Test. */
const gemerkt = new Map<string, { beginn: string; reserviert: string }>();
const merke = (angaben: Partial<{ beginn: string; reserviert: string }>) => {
  const { testId } = test.info();
  gemerkt.set(testId, { beginn: '', reserviert: '', ...gemerkt.get(testId), ...angaben });
};
const erinnere = () => gemerkt.get(test.info().testId) ?? { beginn: '', reserviert: '' };

Given(
  'im Verkauf ist die Vorstellung {string} am {string} mit {int} Reihen zu {int} Plätzen für {string} Euro',
  async (
    { kino },
    titel: string,
    beginn: string,
    reihen: number,
    jeReihe: number,
    preis: string,
  ) => {
    merke({ beginn });
    await kino.inDenVerkauf(titel, beginn, reihen, jeReihe, preis);
  },
);
Given('die Sitzplätze {string} sind reserviert', async ({ kino }, text: string) => {
  await kino.reservieren(plaetze(text));
});
Given('die Sitzplätze {string} sind verkauft', async ({ kino }, text: string) => {
  await kino.kaufen(plaetze(text));
});
Given(
  'der Kinobesucher hat die Sitzplätze {string} ausgewählt',
  async ({ page, kino }, text: string) => {
    const seite = new KaufSeite(page);
    await seite.oeffnen(kino.vorstellungId);
    await seite.auswaehlen(plaetze(text));
  },
);
Given(
  'der Kinobesucher hat die Sitzplätze {string} für sich reserviert',
  async ({ page, kino }, text: string) => {
    merke({ reserviert: text });
    const seite = new KaufSeite(page);
    await seite.oeffnen(kino.vorstellungId);
    await seite.auswaehlen(plaetze(text));
    await seite.reservieren();
  },
);
Given(
  'der Kinobesucher hat die Sitzplätze {string} online gekauft',
  async ({ kino }, text: string) => {
    await kino.kaufen(plaetze(text));
  },
);
Given(
  'der Kinobesucher hat die Sitzplätze {string} bar an der Kasse gekauft',
  async ({ kino }, text: string) => {
    await kino.kaufen(plaetze(text), 'KASSE');
  },
);
Given('das Bezahlsystem lehnt Zahlungen ab', async ({ kino }) => {
  await kino.zahlungenAblehnen();
});
Given('die Vorstellung ist abgesetzt', async ({ kino }) => {
  await kino.absetzen(erinnere().beginn);
});

When('der Kassenmitarbeiter die Kasse öffnet', async ({ page }) => {
  await new KasseSeite(page).oeffnen();
});
When(
  'der Kassenmitarbeiter die Vorstellungen am {string} ansieht',
  async ({ page }, tag: string) => {
    await new KasseSeite(page).oeffnen(isoTag(tag));
  },
);
When(
  'der Kinobesucher die Auslastung der Kinowoche ab {string} ansieht',
  async ({ page }, ab: string) => {
    await page.goto(`/programm/wochenplan?tag=${isoTag(ab)}`);
  },
);
When('der Kinobesucher den Belegungsplan ansieht', async ({ page, kino }) => {
  await new KaufSeite(page).oeffnen(kino.vorstellungId);
});
When(
  'der Kinobesucher sich {int} Sitzplätze vorschlagen lässt',
  async ({ page, kino }, anzahl: number) => {
    const seite = new KaufSeite(page);
    await seite.oeffnen(kino.vorstellungId);
    await seite.vorschlagen(anzahl);
  },
);
When('der Kinobesucher die ausgewählten Sitzplätze reserviert', async ({ page }) => {
  await new KaufSeite(page).reservieren();
});
When(
  'der Kinobesucher online mit der E-Mail-Adresse {string} bezahlt',
  async ({ page }, email: string) => {
    await new KaufSeite(page).onlineBezahlen(email);
  },
);
When('der Kassenmitarbeiter an der Kasse bar kassiert', async ({ page, kino }) => {
  const seite = new KaufSeite(page);
  // Eine Reservierung gehört zur geöffneten Seite. An der Kasse wird deshalb dort neu reserviert.
  await seite.abbrechen();
  await seite.oeffnen(kino.vorstellungId, 'kasse/');
  await seite.auswaehlen(plaetze(erinnere().reserviert));
  await seite.reservieren();
  await seite.barKassieren();
});
When('der Kinobesucher den Kauf abbricht', async ({ page }) => {
  await new KaufSeite(page).abbrechen();
});
When('der Kinobesucher seine Kinokarten ansieht', async ({ page, kino }) => {
  await new KaufSeite(page).kinokartenSuchen(kino.auftragsnummer);
});
When(
  'der Kinobesucher die Kinokarten zur Auftragsnummer {string} ansieht',
  async ({ page }, auftragsnummer: string) => {
    await new KaufSeite(page).kinokartenSuchen(auftragsnummer);
  },
);
When(
  'der Kinobesucher die Kinokarte für {string} online zurückgibt',
  async ({ page, kino }, platz: string) => {
    const seite = new KaufSeite(page);
    await seite.kinokartenSuchen(kino.auftragsnummer);
    await seite.zurueckgeben(plaetze(platz)[0]);
  },
);
When(
  'der Kassenmitarbeiter die Kinokarte für {string} an der Kasse zurücknimmt',
  async ({ page, kino }, platz: string) => {
    const seite = new KaufSeite(page);
    await seite.kinokartenSuchen(kino.auftragsnummer, 'kasse/');
    await seite.zurueckgeben(plaetze(platz)[0]);
  },
);

Then(
  'zeigt die Kasse {string} um {string} mit {int} Prozent Auslastung',
  async ({ page }, titel: string, uhrzeit: string, prozent: number) => {
    const vorstellung = new KasseSeite(page).vorstellung(titel);
    await expect(vorstellung.getByRole('cell', { name: uhrzeit, exact: true })).toBeVisible();
    await expect(vorstellung.getByText(`${prozent} %`, { exact: true })).toBeVisible();
  },
);
Then('zeigt die Kasse keine Vorstellungen', async ({ page }) => {
  await new KasseSeite(page).erwarteKeine();
});
Then('wird {string} an der Kasse verkauft', async ({ page }, titel: string) => {
  await new KasseSeite(page).verkaufen(titel).click();
  await expect(page.getByRole('button', { name: 'Plätze vorschlagen' })).toBeVisible();
});
Then('wird {string} an der Kasse nicht mehr verkauft', async ({ page }, titel: string) => {
  const seite = new KasseSeite(page);
  await expect(seite.vorstellung(titel).getByText('Hat begonnen')).toBeVisible();
  await expect(seite.verkaufen(titel)).toHaveCount(0);
});
Then('ist {string} an der Kasse ausgebucht', async ({ page }, titel: string) => {
  const seite = new KasseSeite(page);
  await expect(seite.vorstellung(titel).getByText('Ausgebucht')).toBeVisible();
  await expect(seite.verkaufen(titel)).toHaveCount(0);
});
Then(
  'sieht der Kinobesucher {string} mit {int} Prozent Auslastung',
  async ({ page }, titel: string, prozent: number) => {
    const vorstellung = page.getByRole('row').filter({ hasText: titel });
    await expect(vorstellung.getByText(`${prozent} %`, { exact: true })).toBeVisible();
    await expect(vorstellung.getByRole('link', { name: /kaufen$/ })).toBeVisible();
  },
);
Then('sieht der Kinobesucher {string} als ausgebucht', async ({ page }, titel: string) => {
  const vorstellung = page.getByRole('row').filter({ hasText: titel });
  await expect(vorstellung.getByText('100 %', { exact: true })).toBeVisible();
  await expect(vorstellung.getByText('Ausgebucht')).toBeVisible();
  await expect(vorstellung.getByRole('link')).toHaveCount(0);
});
Then('sieht der Kinobesucher keine Auslastung', async ({ page }) => {
  await expect(page.locator('.leer')).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
});
Then(
  'zeigt der Belegungsplan die Sitzplätze {string} als {string}',
  async ({ page }, text: string, status: string) => {
    const seite = new KaufSeite(page);
    const erwartet = plaetze(text);
    for (const platz of erwartet) await expect(seite.platz(platz, ZUSTAND[status])).toBeVisible();
    await expect(seite.mitStatus(ZUSTAND[status])).toHaveCount(erwartet.length);
  },
);
Then('zeigt der Belegungsplan {int} freie Sitzplätze', async ({ page }, anzahl: number) => {
  await expect(new KaufSeite(page).mitStatus('frei')).toHaveCount(anzahl);
});
Then('sind sie bis {string} für ihn reserviert', async ({ page }, bis: string) => {
  await expect(page.getByText(`bis ${bis.split(' ')[1]} Uhr reserviert`)).toBeVisible();
});
Then('ist die Vorstellung nicht mehr buchbar', async ({ page }) => {
  await expect(page.getByText('werden keine Kinokarten mehr verkauft')).toBeVisible();
});
Then('werden die Sitzplätze {string} vorgeschlagen', async ({ page }, text: string) => {
  const seite = new KaufSeite(page);
  const erwartet = plaetze(text);
  if (erwartet.length === 0) {
    await expect(page.getByText(/^Es gibt keine \d+ freien Plätze nebeneinander\.$/)).toBeVisible();
  }
  await expect(seite.vorgeschlagen).toHaveCount(erwartet.length);
  for (const platz of erwartet) {
    await expect(seite.platz(platz, 'frei')).toHaveAttribute('aria-pressed', 'true');
  }
});
Then(
  'erhält er Kinokarten für die Sitzplätze {string} zum Gesamtpreis von {string} Euro',
  async ({ page }, text: string, preis: string) => {
    await expect(page.getByText(`Gesamtpreis ${preis.replace('.', ',')} €`)).toBeVisible();
    await new KaufSeite(page).erwarteGueltige(plaetze(text));
  },
);
Then('sind seine Kinokarten für die Sitzplätze {string} gültig', async ({ page }, text: string) => {
  await new KaufSeite(page).erwarteGueltige(plaetze(text));
});
Then('ist seine Kinokarte für {string} zurückgegeben', async ({ page }, platz: string) => {
  const kinokarte = new KaufSeite(page).kinokarte(plaetze(platz)[0]);
  await expect(kinokarte.getByText('Zurückgegeben', { exact: true })).toBeVisible();
});
