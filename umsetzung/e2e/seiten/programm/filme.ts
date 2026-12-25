import { expect, type Locator, type Page } from "@playwright/test";
import { rueckmeldung } from "../rueckmeldung";
import { oeffneAls } from '../anmeldung';

/** Seite Filme (konzeption/ux/programm/ux.md) mit der Liste der Filme und dem Dialog „Neuer Film“. */
export class FilmeSeite {
  readonly dialog: Locator;
  readonly meldung: Locator;
  readonly liste: Locator;
  /** Titel aller Filme in der angezeigten Reihenfolge. */
  readonly titel: Locator;
  readonly leer: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole("dialog", { name: "Neuer Film" });
    this.meldung = page.getByRole("status");
    this.liste = page.getByRole("table", { name: "Filme", exact: true });
    this.titel = this.liste.getByRole("rowheader");
    this.leer = page.getByText(
      "Noch keine Filme angelegt. Mit „Neuer Film“ legst du den ersten an.",
      { exact: true },
    );
  }

  async oeffnen(): Promise<void> {
    await oeffneAls(this.page, "kinomanager", "/programm/filme");
  }

  async filmAnlegen(
    titel: string,
    minuten: number,
    altersfreigabe: string,
  ): Promise<void> {
    await this.oeffnen();
    await this.page.getByRole("button", { name: "Neuer Film" }).click();
    await this.dialog.getByLabel("Titel").fill(titel);
    await this.dialog.getByLabel("Laufzeit in Minuten").fill(String(minuten));
    await this.dialog
      .getByRole("radio", {
        name: altersfreigabe.replace("FSK", "FSK "),
        exact: true,
      })
      .check();
    await this.dialog.getByRole("button", { name: "Film anlegen" }).click();
  }

  async korrigieren(
    bisher: string,
    titel: string,
    minuten: number,
    altersfreigabe: string,
  ) {
    const dialog = await this.bearbeiten(bisher);
    await dialog.getByLabel("Titel", { exact: true }).fill(titel);
    await dialog.getByLabel("Laufzeit in Minuten").fill(String(minuten));
    await dialog.getByLabel("Altersfreigabe").selectOption(altersfreigabe);
    await this.speichern(dialog, "Angaben speichern");
  }

  async verleihvorgabeErfassen(titel: string, vorgabe: string): Promise<void> {
    const dialog = await this.bearbeiten(titel);
    await dialog.getByLabel("Verleihvorgabe").fill(vorgabe);
    await this.speichern(dialog, "Verleihvorgabe ergänzen");
  }

  /** Ersetzt die vorhandene Werbung durch einen Werbespot. */
  async werbungZuordnen(
    titel: string,
    werbespot: string,
    minuten: number,
  ): Promise<void> {
    const dialog = await this.bearbeiten(titel);
    const entfernen = dialog.getByRole("button", {
      name: /^Werbespot \d+ entfernen$/,
    });
    for (let anzahl = await entfernen.count(); anzahl > 0; anzahl--)
      await entfernen.first().click();
    await dialog.getByRole("button", { name: "Werbespot hinzufügen" }).click();
    const spot = dialog.getByRole("group", { name: "Werbespot 1" });
    await spot.getByRole("textbox", { name: "Werbespot" }).fill(werbespot);
    await spot.getByLabel("Minuten").fill(String(minuten));
    await this.speichern(dialog, "Werbung speichern");
  }

  /** Ohne Adresse wird das Filmplakat entfernt. */
  async filmplakatZuordnen(titel: string, adresse = ""): Promise<void> {
    const dialog = await this.bearbeiten(titel);
    await dialog.getByLabel("Adresse des Filmplakats").fill(adresse);
    await this.speichern(dialog, "Filmplakat speichern");
  }

  /** Nach dem Speichern bleibt der Dialog offen. Bei einem Fehler auch hier, damit der Dann-Schritt ihn sieht. */
  private async speichern(dialog: Locator, knopf: string): Promise<void> {
    await dialog.getByRole("button", { name: knopf }).click();
    await rueckmeldung(this.page);
    if (await dialog.getByRole("status").filter({ hasText: /\S/ }).count())
      await dialog.getByRole("button", { name: "Schließen" }).click();
  }

  private async bearbeiten(titel: string): Promise<Locator> {
    await this.oeffnen();
    await this.page
      .getByRole("button", { name: `${titel} bearbeiten`, exact: true })
      .click();
    return this.page.getByRole("dialog", { name: `${titel} bearbeiten` });
  }

  zeile(titel: string): Locator {
    return this.liste
      .getByRole("row")
      .filter({
        has: this.page.getByRole("rowheader", { name: titel, exact: true }),
      });
  }

  /** Zelle eines Films in der Spalte mit der angegebenen Überschrift. */
  async zelle(titel: string, spalte: string): Promise<Locator> {
    await expect(this.liste).toBeVisible();
    const spalten = await this.liste.getByRole("columnheader").allInnerTexts();
    const index = spalten.findIndex((text) => text.trim() === spalte);
    expect(
      index,
      `Spalte „${spalte}“ in ${spalten.join(", ")}`,
    ).toBeGreaterThan(0);
    // Die erste Spalte ist die Zeilenüberschrift und zählt nicht als Zelle.
    return this.zeile(titel)
      .getByRole("cell")
      .nth(index - 1);
  }

  aufklappknopf(titel: string): Locator {
    return this.zeile(titel).getByRole("button", { name: `zu ${titel}` });
  }

  async aufklappen(titel: string): Promise<void> {
    const knopf = this.aufklappknopf(titel);
    if ((await knopf.getAttribute("aria-expanded")) !== "true")
      await knopf.click();
    await expect(knopf).toHaveAttribute("aria-expanded", "true");
  }

  /** Sichtbarer Eintrag unter den aufgeklappten Filmen. Zugeklappte Einzelheiten findet die Suche nicht. */
  einzelheit(text: string): Locator {
    return this.liste
      .getByRole("listitem")
      .and(this.page.getByText(text, { exact: true }));
  }
}
