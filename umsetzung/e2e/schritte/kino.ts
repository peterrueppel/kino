import type { APIRequestContext, Page } from "@playwright/test";
import { anmelden, token } from "../seiten/anmeldung";
import { isoTag, kinowoche, zeitpunkt } from "../zeit";

const backend = "http://localhost:18080";
/** Gilt, solange ein Szenario nichts anderes sagt. */
export const MITTAGS_VOR_DER_KINOWOCHE = "04.01.2027 12:00";
const FILMPLAKAT =
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"/>';
const E_MAIL = "besuch@example.org";

export interface Sitzplatz {
  reihe: string;
  nummer: number;
}

/** „2/1, 2/2“ sind die Plätze 1 und 2 in Reihe 2. */
export function plaetze(text: string): Sitzplatz[] {
  return text
    .split(",")
    .map((teil) => teil.trim())
    .filter(Boolean)
    .map((teil) => ({
      reihe: teil.split("/")[0],
      nummer: Number(teil.split("/")[1]),
    }));
}

/** Stellt die Ausgangslage eines Szenarios über die API her, so wie es die Oberfläche auch täte. */
export class Kino {
  private readonly filme = new Map<string, string>();
  private readonly werbung = new Map<
    string,
    { titel: string; dauer: string }[]
  >();
  private readonly saele = new Map<string, string>();
  private readonly wochenplaene = new Map<string, string>();

  /** Vorstellung, um die es im Szenario geht. */
  vorstellungId = "";
  /** Zeit, auf der die Uhr steht. */
  jetzt = MITTAGS_VOR_DER_KINOWOCHE;
  private beginn = "";
  auftragsnummer = "";

  constructor(
    private readonly request: APIRequestContext,
    private readonly page: Page,
  ) {}

  async zuruecksetzen(): Promise<void> {
    await this.sende("/test/reset");
    await anmelden(this.request, "admin", backend);
    // Filmplakate liegen bei fremden Anbietern, die Tests brauchen kein Internet.
    await this.page.route("https://filmplakate.example/**", (aufruf) =>
      aufruf.fulfill({ contentType: "image/svg+xml", body: FILMPLAKAT }),
    );
    await this.sende("/test/bezahlsystem", { lehntAb: false });
    await this.stelleUhr(MITTAGS_VOR_DER_KINOWOCHE);
  }

  /** Stellt die Uhr im Backend und im Browser. */
  async stelleUhr(zeit: string): Promise<void> {
    this.jetzt = zeit;
    const jetzt = zeitpunkt(zeit);
    await this.sende("/test/uhr", { jetzt: jetzt.toISOString() });
    await this.page.clock.setFixedTime(jetzt);
  }

  async zahlungenAblehnen(): Promise<void> {
    await this.sende("/test/bezahlsystem", { lehntAb: true });
  }

  async filmAnlegen(
    titel: string,
    minuten: number,
    altersfreigabe: string,
  ): Promise<void> {
    const film = { titel, laufzeit: `PT${minuten}M`, altersfreigabe };
    this.filme.set(
      titel,
      (await this.sende<{ id: string }>("/api/programm/film", film)).id,
    );
    this.werbung.set(titel, []);
  }

  async werbungZuordnen(
    film: string,
    titel: string,
    minuten: number,
  ): Promise<void> {
    const werbung = [
      ...finde(this.werbung, film),
      { titel, dauer: `PT${minuten}M` },
    ];
    this.werbung.set(film, werbung);
    await this.sende(
      `/api/programm/film/${finde(this.filme, film)}/werbung-zuordnen`,
      { werbung },
    );
  }

  async filmplakatZuordnen(film: string, adresse: string): Promise<void> {
    const pfad = `/api/programm/film/${finde(this.filme, film)}/filmplakat-zuordnen`;
    await this.sende(pfad, { filmplakat: { adresse } });
  }

  async verleihvorgabeErfassen(film: string, vorgabe: string): Promise<void> {
    const pfad = `/api/programm/film/${finde(this.filme, film)}/verleihvorgabe-erfassen`;
    await this.sende(pfad, { vorgabe });
  }

  async saalEinrichten(
    name: string,
    reihen: number,
    jeReihe: number,
    ab: string,
  ): Promise<void> {
    const saal = {
      name,
      saalplan: saalplan(reihen, jeReihe),
      gueltigAb: isoTag(ab),
    };
    this.saele.set(
      name,
      (await this.sende<{ id: string }>("/api/saalverwaltung/saal", saal)).id,
    );
  }

  async saalUmbauen(
    name: string,
    reihen: number,
    jeReihe: number,
    ab: string,
  ): Promise<void> {
    const umbau = {
      saalplan: saalplan(reihen, jeReihe),
      gueltigAb: isoTag(ab),
    };
    await this.sende(
      `/api/saalverwaltung/saal/${finde(this.saele, name)}/saal-umbauen`,
      umbau,
    );
  }

  async wochenplanAnlegen(ab: string): Promise<void> {
    const ersterTag = isoTag(ab);
    const { id } = await this.sende<{ id: string }>(
      "/api/programm/wochenplan",
      { ersterTag },
    );
    this.wochenplaene.set(ersterTag, id);
  }

  async filmPlanen(
    film: string,
    beginn: string,
    saal: string,
    preis = "11.00",
  ): Promise<string> {
    return this.planen(beginn, saal, {
      art: "FILMVORSTELLUNG",
      filmId: finde(this.filme, film),
      kartenpreis: { betrag: preis, waehrung: "EUR" },
    });
  }

  async schulveranstaltungPlanen(
    film: string,
    beginn: string,
    saal: string,
  ): Promise<void> {
    await this.planen(beginn, saal, {
      art: "SCHULVERANSTALTUNG",
      filmId: finde(this.filme, film),
    });
  }

  async konzertPlanen(
    titel: string,
    minuten: number,
    beginn: string,
    saal: string,
  ): Promise<void> {
    await this.planen(beginn, saal, {
      art: "KONZERT",
      titel,
      dauer: `PT${minuten}M`,
      kartenpreis: { betrag: "25.00", waehrung: "EUR" },
    });
  }

  async wochenplanFreigeben(tag: string): Promise<void> {
    const id = finde(this.wochenplaene, kinowoche(tag));
    await this.sende(`/api/programm/wochenplan/${id}/wochenplan-freigeben`);
  }

  /** Ohne Beginn die Vorstellung, die in den Verkauf kam. */
  async absetzen(beginn = this.beginn): Promise<void> {
    const id = finde(this.wochenplaene, kinowoche(beginn));
    const { vorstellungId } = this;
    await this.sende(`/api/programm/wochenplan/${id}/vorstellung-absetzen`, {
      vorstellungId,
    });
  }

  /** Eine einzelne Vorstellung vom Film bis zur Freigabe, danach ist sie im Verkauf. */
  async inDenVerkauf(
    titel: string,
    beginn: string,
    reihen: number,
    jeReihe: number,
    preis: string,
  ): Promise<void> {
    await this.filmAnlegen(titel, 154, "FSK16");
    await this.saalEinrichten("Saal 1", reihen, jeReihe, "01.01.2027");
    this.vorstellungId = await this.filmPlanen(titel, beginn, "Saal 1", preis);
    await this.wochenplanFreigeben(beginn);
    this.beginn = beginn;
  }

  async reservieren(sitzplaetze: Sitzplatz[]): Promise<string> {
    const pfad = this.vorstellung("sitzplaetze-reservieren");
    return (
      await this.sende<{ result: { reservierungId: string } }>(pfad, {
        sitzplaetze,
      })
    ).result.reservierungId;
  }

  async kaufen(
    sitzplaetze: Sitzplatz[],
    vertriebsweg: "ONLINE" | "KASSE" = "ONLINE",
  ) {
    const zahlung =
      vertriebsweg === "ONLINE"
        ? { zahlungsart: "UNBAR", email: { adresse: E_MAIL } }
        : { zahlungsart: "BAR" };
    const reservierungId = await this.reservieren(sitzplaetze);
    const kauf = { reservierungId, vertriebsweg, ...zahlung };
    const pfad = this.vorstellung("kauf-abschliessen");
    this.auftragsnummer = (
      await this.sende<{ result: string }>(pfad, kauf)
    ).result;
  }

  async kartennummern(): Promise<string[]> {
    const pfad = `${backend}/api/kartenverkauf/kinokarten-anzeigen`;
    const { auftragsnummer } = this;
    const antwort = await this.request.get(pfad, {
      params: { auftragsnummer },
    });
    return ((await antwort.json()) as { kartennummer: string }[]).map(
      (k) => k.kartennummer,
    );
  }

  async zurueckgeben(): Promise<void> {
    await this.sende(this.vorstellung("kinokarten-zurueckgeben"), {
      auftragsnummer: this.auftragsnummer,
      kartennummern: await this.kartennummern(),
      vertriebsweg: "ONLINE",
    });
  }

  async entwerten(): Promise<void> {
    const { vorstellungId } = this;
    for (const nummer of await this.kartennummern()) {
      const pfad = `/api/saalbetrieb/kinokarte/${nummer}/kinokarte-entwerten`;
      await this.sende(pfad, { vorstellungId });
    }
  }

  async abrechnen(ab: string): Promise<void> {
    await this.sende("/api/abrechnung/wochenabrechnung", {
      ersterTag: isoTag(ab),
    });
  }

  private vorstellung(operation: string): string {
    return `/api/kartenverkauf/vorstellung/${this.vorstellungId}/${operation}`;
  }

  private async planen(
    beginn: string,
    saal: string,
    angaben: object,
  ): Promise<string> {
    const woche = kinowoche(beginn);
    if (!this.wochenplaene.has(woche)) {
      await this.wochenplanAnlegen(woche.split("-").reverse().join("."));
    }
    const pfad = `/api/programm/wochenplan/${finde(this.wochenplaene, woche)}/vorstellung-planen`;
    const vorstellung = {
      saalId: finde(this.saele, saal),
      beginn: zeitpunkt(beginn).toISOString(),
      ...angaben,
    };
    return (await this.sende<{ result: string }>(pfad, vorstellung)).result;
  }

  private async sende<T = void>(pfad: string, data?: object): Promise<T> {
    const antwort = await this.request.post(`${backend}${pfad}`, {
      data,
      headers: await token(this.request),
    });
    const text = await antwort.text();
    if (!antwort.ok())
      throw new Error(`Ausgangslage: ${pfad} ${antwort.status()} ${text}`);
    return (text ? JSON.parse(text) : undefined) as T;
  }
}

function finde<T>(werte: Map<string, T>, name: string): T {
  const wert = werte.get(name);
  if (wert === undefined)
    throw new Error(`Ausgangslage: „${name}“ gibt es nicht`);
  return wert;
}

function saalplan(reihen: number, anzahlPlaetze: number): object {
  const bezeichnungen = Array.from({ length: reihen }, (_, index) =>
    String(index + 1),
  );
  return {
    reihen: bezeichnungen.map((bezeichnung) => ({
      bezeichnung,
      anzahlPlaetze,
    })),
  };
}
