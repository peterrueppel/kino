import { expect, type Page } from "@playwright/test";
import { FilmeSeite } from "../../seiten/programm/filme";
import { Given, Then, When } from "../test";

/** Fehlertexte laut konzeption/ux/programm/film-anlegen.md */
const fehlertexte: Record<string, string> = {
  FilmtitelFehlt: "Der Titel fehlt. Gib den Titel des Films ein.",
  UngueltigeLaufzeit:
    "Die Laufzeit ist ungültig. Sie muss zwischen 1 und 360 Minuten liegen.",
};

Given("es gibt keine Filme", async () => {
  // Der Bestand ist zu Beginn jedes Szenarios leer, siehe kino in schritte/test.ts.
});

Given(
  "es gibt den Film {string} mit {int} Minuten und {string}",
  async ({ kino }, titel: string, minuten: number, altersfreigabe: string) => {
    await kino.filmAnlegen(titel, minuten, altersfreigabe);
  },
);

Given(
  "dem Film {string} ist der Werbespot {string} mit {int} Minuten zugeordnet",
  async ({ kino }, titel: string, werbespot: string, minuten: number) => {
    await kino.werbungZuordnen(titel, werbespot, minuten);
  },
);

Given(
  "für den Film {string} ist die Verleihvorgabe {string} erfasst",
  async ({ kino }, titel: string, verleihvorgabe: string) => {
    await kino.verleihvorgabeErfassen(titel, verleihvorgabe);
  },
);

When(
  "der Kinomanager den Film {string} mit {int} Minuten und {string} anlegt",
  async ({ page }, titel: string, minuten: number, altersfreigabe: string) => {
    await new FilmeSeite(page).filmAnlegen(titel, minuten, altersfreigabe);
  },
);

Given(
  "dem Film {string} ist das Filmplakat {string} zugeordnet",
  async ({ kino }, titel: string, adresse: string) => {
    await kino.filmplakatZuordnen(titel, adresse);
  },
);
When(
  "der Kinomanager dem Film {string} das Filmplakat {string} zuordnet",
  async ({ page }, titel: string, adresse: string) => {
    await new FilmeSeite(page).filmplakatZuordnen(titel, adresse);
  },
);
When(
  "der Kinomanager das Filmplakat des Films {string} entfernt",
  async ({ page }, titel: string) => {
    await new FilmeSeite(page).filmplakatZuordnen(titel);
  },
);

When("der Kinomanager die Filme zur Planung ansieht", async ({ page }) => {
  await new FilmeSeite(page).oeffnen();
});

When(
  "der Kinomanager den Film {string} auf {string} mit {int} Minuten und {string} korrigiert",
  async (
    { page },
    bisher: string,
    titel: string,
    minuten: number,
    altersfreigabe: string,
  ) => {
    await new FilmeSeite(page).korrigieren(
      bisher,
      titel,
      minuten,
      altersfreigabe,
    );
  },
);

When(
  "der Kinomanager für den Film {string} die Verleihvorgabe {string} erfasst",
  async ({ page }, titel: string, vorgabe: string) => {
    await new FilmeSeite(page).verleihvorgabeErfassen(titel, vorgabe);
  },
);

When(
  "der Kinomanager dem Film {string} den Werbespot {string} mit {int} Minuten zuordnet",
  async ({ page }, titel: string, werbespot: string, minuten: number) => {
    await new FilmeSeite(page).werbungZuordnen(titel, werbespot, minuten);
  },
);

Then(
  "hat der Film {string} die Verleihvorgaben {string} und {string}",
  async ({ page }, titel: string, erste: string, zweite: string) => {
    const seite = new FilmeSeite(page);
    await expect(seite.aufklappknopf(titel)).toHaveAccessibleName(
      /\b2 Verleihvorgaben\b/,
    );
    await seite.aufklappen(titel);
    await expect(seite.einzelheit(erste)).toBeVisible();
    await expect(seite.einzelheit(zweite)).toBeVisible();
  },
);

Then("gibt es den Film {string}", async ({ page }, titel: string) => {
  const seite = new FilmeSeite(page);
  await expect(seite.meldung).toHaveText(`Film „${titel}“ wurde angelegt.`);
  await expect(seite.titel).toHaveText([titel]);
});

Then(
  "wird das Anlegen mit {string} abgelehnt",
  async ({ page }, fehler: string) => {
    const text = fehlertexte[fehler];
    expect(text, `kein Fehlertext für ${fehler}`).toBeDefined();
    await expect(new FilmeSeite(page).dialog.getByText(text)).toBeVisible();
  },
);

Then("sieht er keine Filme", async ({ page }) => {
  const seite = new FilmeSeite(page);
  await expect(seite.leer).toBeVisible();
  await expect(seite.liste).toHaveCount(0);
});

Then(
  "hat der Film {string} eine Laufzeit von {int} Minuten und die Altersfreigabe {string}",
  async ({ page }, titel: string, minuten: number, altersfreigabe: string) => {
    const seite = new FilmeSeite(page);
    await expect(await seite.zelle(titel, "Laufzeit")).toHaveText(
      `${minuten} Min.`,
    );
    await expect(await seite.zelle(titel, "Altersfreigabe")).toHaveText(
      altersfreigabe.replace("FSK", "FSK "),
    );
  },
);

const dauertAlsFilmvorstellung = async (
  { page }: { page: Page },
  titel: string,
  minuten: number,
) => {
  const zelle = await new FilmeSeite(page).zelle(
    titel,
    "Dauer als Filmvorstellung",
  );
  await expect(zelle).toHaveText(`${minuten} Min.`);
};
Then(
  "dauert der Film {string} als Filmvorstellung {int} Minuten",
  dauertAlsFilmvorstellung,
);
Then(
  "der Film {string} dauert als Filmvorstellung {int} Minuten",
  dauertAlsFilmvorstellung,
);

Then(
  "der Film {string} hat keine Werbung und keine Verleihvorgaben",
  async ({ page }, titel: string) => {
    const seite = new FilmeSeite(page);
    await expect(
      await seite.zelle(titel, "Verleihvorgaben und Werbung"),
    ).toHaveText("keine");
    await expect(seite.aufklappknopf(titel)).toHaveCount(0);
  },
);

const hatWerbespot = async (
  { page }: { page: Page },
  titel: string,
  werbespot: string,
  minuten: number,
) => {
  const seite = new FilmeSeite(page);
  await expect(seite.aufklappknopf(titel)).toHaveAccessibleName(
    /\b1 Werbespot\b/,
  );
  await seite.aufklappen(titel);
  await expect(seite.einzelheit(`${werbespot}, ${minuten} Min.`)).toBeVisible();
};
Then(
  "hat der Film {string} den Werbespot {string} mit {int} Minuten",
  hatWerbespot,
);
Then(
  "der Film {string} hat den Werbespot {string} mit {int} Minuten",
  hatWerbespot,
);

Then(
  "der Film {string} hat die Verleihvorgabe {string}",
  async ({ page }, titel: string, verleihvorgabe: string) => {
    const seite = new FilmeSeite(page);
    await expect(seite.aufklappknopf(titel)).toHaveAccessibleName(
      /\b1 Verleihvorgabe\b/,
    );
    await seite.aufklappen(titel);
    await expect(seite.einzelheit(verleihvorgabe)).toBeVisible();
  },
);

Then(
  "sieht er die Filme in der Reihenfolge {string}, {string}",
  async ({ page }, erster: string, zweiter: string) => {
    await expect(new FilmeSeite(page).titel).toHaveText([erster, zweiter]);
  },
);

Then(
  "sieht er {int} Filme mit dem Titel {string}",
  async ({ page }, anzahl: number, titel: string) => {
    await expect(new FilmeSeite(page).zeile(titel)).toHaveCount(anzahl);
  },
);
