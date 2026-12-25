import type { APIRequestContext } from '@playwright/test';

interface Film {
  titel: string;
  laufzeit: string;
  altersfreigabe: string;
  verleihvorgaben: string[];
  werbung: { titel: string; dauer: string }[];
}

const backend = 'http://localhost:18080';

/** Sammelt die Filme aus den Angenommen-Schritten eines Szenarios und legt sie vor dem Wenn-Schritt an. */
export class FilmAusgangslage {
  private readonly filme: Film[] = [];

  constructor(private readonly request: APIRequestContext) {}

  film(titel: string, minuten: number, altersfreigabe: string): void {
    this.filme.push({
      titel,
      laufzeit: `PT${minuten}M`,
      altersfreigabe,
      verleihvorgaben: [],
      werbung: [],
    });
  }

  werbespot(titel: string, werbespot: string, minuten: number): void {
    this.gesammelterFilm(titel).werbung.push({ titel: werbespot, dauer: `PT${minuten}M` });
  }

  verleihvorgabe(titel: string, verleihvorgabe: string): void {
    this.gesammelterFilm(titel).verleihvorgaben.push(verleihvorgabe);
  }

  async anlegen(): Promise<void> {
    for (const film of this.filme.splice(0)) {
      const { titel, laufzeit, altersfreigabe, verleihvorgaben, werbung } = film;
      // Testdaten-Zugang nur, bis VerleihvorgabeErfassen und WerbungZuordnen umgesetzt sind.
      if (verleihvorgaben.length > 0 || werbung.length > 0) {
        await this.sende('/test/programm/film', film);
      } else {
        await this.sende('/api/programm/film', { titel, laufzeit, altersfreigabe });
      }
    }
  }

  private gesammelterFilm(titel: string): Film {
    const treffer = this.filme.filter((film) => film.titel === titel);
    if (treffer.length !== 1) {
      throw new Error(`Ausgangslage: ${treffer.length} Filme mit dem Titel „${titel}“, erwartet 1`);
    }
    return treffer[0];
  }

  private async sende(pfad: string, data: object): Promise<void> {
    const antwort = await this.request.post(`${backend}${pfad}`, { data });
    if (antwort.status() !== 201) {
      throw new Error(`Film anlegen fehlgeschlagen: ${antwort.status()} ${await antwort.text()}`);
    }
  }
}
