import { expect, type Page } from "@playwright/test";
import { WochenplanungSeite } from "../../seiten/programm/wochenplanung";
import { isoTag, tagLang } from "../../zeit";
import { Given, Then, When } from "../test";

const PLAETZE_JE_REIHE = 10;

const planen = "Vorstellung planen";

Given(
  "es gibt den Saal {string} mit {int} Plätzen ab {string}",
  async ({ kino }, name: string, plaetze: number, ab: string) => {
    await kino.saalEinrichten(
      name,
      plaetze / PLAETZE_JE_REIHE,
      PLAETZE_JE_REIHE,
      ab,
    );
  },
);
Given(
  "{string} wird ab {string} auf {int} Plätze umgebaut",
  async ({ kino }, name: string, ab: string, plaetze: number) => {
    await kino.saalUmbauen(
      name,
      plaetze / PLAETZE_JE_REIHE,
      PLAETZE_JE_REIHE,
      ab,
    );
  },
);
When(
  "{string} ab {string} auf {int} Plätze umgebaut wird",
  async ({ kino }, name: string, ab: string, plaetze: number) => {
    await kino.saalUmbauen(
      name,
      plaetze / PLAETZE_JE_REIHE,
      PLAETZE_JE_REIHE,
      ab,
    );
  },
);
Given("es gibt den Wochenplan ab {string}", async ({ kino }, ab: string) => {
  await kino.wochenplanAnlegen(ab);
});
Given(
  "der Wochenplan ab {string} ist freigegeben",
  async ({ kino }, ab: string) => {
    await kino.wochenplanFreigeben(ab);
  },
);
Given(
  "der Film {string} ist am {string} in {string} geplant",
  async ({ kino }, film: string, beginn: string, saal: string) => {
    await kino.filmPlanen(film, beginn, saal);
  },
);
Given(
  "eine Schulveranstaltung mit dem Film {string} ist am {string} in {string} geplant",
  async ({ kino }, film: string, beginn: string, saal: string) => {
    await kino.schulveranstaltungPlanen(film, beginn, saal);
  },
);

When(
  "der Kinomanager den Wochenplan ab {string} anlegt",
  async ({ page }, ab: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.anlegen();
  },
);
When(
  "der Kinomanager den Wochenplan ab {string} freigibt",
  async ({ page }, ab: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.freigeben();
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} den Film {string} am {string} in {string} für {string} Euro plant",
  async (
    { page },
    ab: string,
    film: string,
    beginn: string,
    saal: string,
    preis: string,
  ) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen(planen, { film, beginn, saal, preis });
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} den Film {string} am {string} in {string} ohne Kartenpreis plant",
  async ({ page }, ab: string, film: string, beginn: string, saal: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen(planen, { film, beginn, saal });
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} eine Filmvorstellung ohne Film am {string} in {string} plant",
  async ({ page }, ab: string, beginn: string, saal: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen(planen, { beginn, saal, preis: "11,00" });
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} eine Schulveranstaltung mit dem Film {string} am {string} in {string} plant",
  async ({ page }, ab: string, film: string, beginn: string, saal: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen(planen, {
      art: "Schulveranstaltung",
      film,
      beginn,
      saal,
    });
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} das Konzert {string} mit {int} Minuten am {string} in {string} für {string} Euro plant",
  async (
    { page },
    ab: string,
    titel: string,
    minuten: number,
    beginn: string,
    saal: string,
    preis: string,
  ) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen(planen, {
      art: "Konzert",
      titel,
      minuten,
      beginn,
      saal,
      preis,
    });
  },
);
When(
  "der Kinomanager im Wochenplan ab {string} die Zusatzvorstellung {string} am {string} in {string} für {string} Euro plant",
  async (
    { page },
    ab: string,
    film: string,
    beginn: string,
    saal: string,
    preis: string,
  ) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    await seite.planen("Zusatzvorstellung planen", {
      film,
      beginn,
      saal,
      preis,
    });
  },
);
When(
  "der Kinomanager die Vorstellung am {string} in {string} entfernt",
  async ({ page }, beginn: string, saal: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(beginn);
    await seite.entfernen(beginn, saal);
  },
);
When(
  "der Kinomanager die Vorstellung am {string} in {string} absetzt",
  async ({ page }, beginn: string, saal: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(beginn);
    await seite.absetzen(beginn, saal);
  },
);
When(
  "der Kinomanager die Säle zur Planung am {string} ansieht",
  async ({ page }, tag: string) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(tag);
    await seite.saeleAnsehen(tag);
  },
);
When(
  "der Kinomanager die Wochenplanung zum {string} ansieht",
  async ({ page }, tag: string) => {
    await new WochenplanungSeite(page).oeffnen(tag);
  },
);
When(
  "der Kinobesucher den Wochenplan zum {string} ansieht",
  async ({ page }, tag: string) => {
    await page.goto(`/programm/wochenplan?tag=${isoTag(tag)}`);
  },
);

Then("sieht er die Säle {string}", async ({ page }, saele: string) => {
  const erwartet = ["Bitte wählen", ...saele.split(", ").filter(Boolean)];
  await expect(new WochenplanungSeite(page).saal.locator("option")).toHaveText(
    erwartet,
  );
});
Then(
  "ist der Wochenplan ab {string} freigegeben",
  async ({ page }, ab: string) => {
    await new WochenplanungSeite(page).oeffnen(ab);
    await expect(page.getByText("Freigegeben", { exact: true })).toBeVisible();
  },
);
Then(
  "ist der Wochenplan ab {string} ein Entwurf ohne Vorstellungen",
  async ({ page }, ab: string) => {
    await new WochenplanungSeite(page).oeffnen(ab);
    await expect(page.getByText("Entwurf", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Noch keine Vorstellungen geplant."),
    ).toBeVisible();
  },
);
Then(
  "enthält der Wochenplan ab {string} die Vorstellung {string} in {string} von {string} bis {string}",
  async (
    { page },
    ab: string,
    titel: string,
    saal: string,
    beginn: string,
    ende: string,
  ) => {
    const seite = new WochenplanungSeite(page);
    await seite.oeffnen(ab);
    const zeile = seite.vorstellung(beginn, saal);
    await expect(zeile.getByRole("rowheader")).toHaveText(titel);
    await expect(seite.zelle(zeile, "Ende")).toHaveText(ende.slice(11));
  },
);
Then(
  "im Wochenplan ab {string} sind noch {int} Zusatzvorstellungen möglich",
  async ({ page }, ab: string, anzahl: number) => {
    await new WochenplanungSeite(page).oeffnen(ab);
    await expect(page.getByText("Freigegeben", { exact: true })).toBeVisible();
    const hinweis = page.getByText("als Ersatz nach einem Saalumbau möglich.");
    if (anzahl === 0) await expect(hinweis).toHaveCount(0);
    else
      await expect(hinweis).toContainText(
        `Noch ${anzahl} ${anzahl === 1 ? "Zusatzvorstellung" : "Zusatzvorstellungen"} als`,
      );
  },
);
for (const [schritt, zustand] of [
  ["vom Kinomanager abgesetzt", "Abgesetzt"],
  ["wegen Saalumbaus abgesetzt", "Abgesetzt wegen Saalumbaus"],
  ["nicht abgesetzt", "Geplant"],
]) {
  Then(
    `ist die Vorstellung am {string} in {string} ${schritt}`,
    async ({ page }, beginn: string, saal: string) => {
      const seite = new WochenplanungSeite(page);
      await seite.oeffnen(beginn);
      await expect(
        seite.zelle(seite.vorstellung(beginn, saal), "Zustand"),
      ).toHaveText(zustand);
    },
  );
}
Then(
  "sieht er in der Wochenplanung {int} Vorstellungen",
  async ({ page }, anzahl: number) => {
    await expect(new WochenplanungSeite(page).vorstellungen).toHaveCount(
      anzahl,
    );
  },
);
Then(
  "sieht er im öffentlichen Wochenplan {int} Vorstellungen",
  async ({ page }, anzahl: number) => {
    await expect(page.getByRole("rowheader")).toHaveCount(anzahl);
  },
);
const imWochenplan = (page: Page, titel: string) =>
  page
    .getByRole("list", { name: "Filme dieser Kinowoche" })
    .getByRole("listitem")
    .filter({ hasText: titel });
Then(
  "sieht er zum Film {string} das Filmplakat {string}",
  async ({ page }, titel: string, adresse: string) => {
    await expect(imWochenplan(page, titel)).toHaveCount(1);
    const bild = imWochenplan(page, titel).getByRole("img", {
      name: `Filmplakat zu ${titel}`,
    });
    await expect(bild).toBeVisible();
    await expect(bild).toHaveAttribute("src", adresse);
  },
);
Then(
  "sieht er zum Film {string} kein Filmplakat",
  async ({ page }, titel: string) => {
    await expect(imWochenplan(page, titel)).toHaveCount(1);
    await expect(imWochenplan(page, titel).getByRole("img")).toHaveCount(0);
  },
);
Then(
  "im öffentlichen Wochenplan zum {string} steht die Vorstellung {string}",
  async ({ page }, tag: string, titel: string) => {
    await page.goto(`/programm/wochenplan?tag=${isoTag(tag)}`);
    const amTag = page.getByRole("table", { name: tagLang(tag) });
    await expect(amTag.getByRole("rowheader", { name: titel })).toBeVisible();
  },
);
Then(
  "im öffentlichen Wochenplan zum {string} stehen keine Vorstellungen",
  async ({ page }, tag: string) => {
    await page.goto(`/programm/wochenplan?tag=${isoTag(tag)}`);
    await expect(
      page.getByText("gibt es keine öffentlichen Vorstellungen."),
    ).toBeVisible();
  },
);
