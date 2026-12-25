export type FilmId = string & { readonly __brand: 'FilmId' };

export type Altersfreigabe = 'FSK0' | 'FSK6' | 'FSK12' | 'FSK16' | 'FSK18';

export const ALTERSFREIGABEN: readonly Altersfreigabe[] = [
  'FSK0',
  'FSK6',
  'FSK12',
  'FSK16',
  'FSK18',
];

/** Dauer nach ISO-8601, z. B. PT2H34M oder PT45S. */
export type Dauer = string;

/** Dauer nach ISO-8601, z. B. PT154M. */
export type Laufzeit = Dauer;

export interface Werbespot {
  readonly titel: string;
  readonly dauer: Dauer;
}

/** Bild, mit dem ein Film beworben wird. Gespeichert ist nur, wo es im Internet liegt. */
export interface Filmplakat {
  readonly adresse: string;
}

/** Read Model: Film mit allem, was der Kinomanager bei der Planung beachtet. */
export interface FilmAuswahl {
  readonly filmId: FilmId;
  readonly titel: string;
  readonly laufzeit: Laufzeit;
  readonly altersfreigabe: Altersfreigabe;
  readonly verleihvorgaben: readonly string[];
  readonly werbung: readonly Werbespot[];
  readonly dauerAlsFilmvorstellung: Dauer;
  readonly filmplakat?: Filmplakat;
}

export const HOECHSTE_LAUFZEIT_MINUTEN = 6 * 60;

export function laufzeitAusMinuten(minuten: number): Laufzeit {
  return `PT${minuten}M`;
}

/** Nur zur Benutzerführung, durchgesetzt wird INV-1 im Backend: positiv und höchstens 6 Stunden. */
export function erfuelltInv1Laufzeit(minuten: number): boolean {
  return minuten > 0 && minuten <= HOECHSTE_LAUFZEIT_MINUTEN;
}

/** Nur zur Benutzerführung, durchgesetzt wird INV-2 im Backend: der Titel ist nicht leer. */
export function erfuelltInv2Filmtitel(titel: string): boolean {
  return titel.trim() !== '';
}

/** Nur zur Benutzerführung, durchgesetzt wird die Regel im Backend: vollständige https-Adresse, höchstens 2000 Zeichen. */
export function istFilmplakatAdresse(adresse: string): boolean {
  return adresse.length <= 2000 && /^https:\/\/[^/\s]+\S*$/i.test(adresse);
}

/** 154 wird zu „2 Std. 34 Min.“. */
export function formatiereLaufzeit(minuten: number): string {
  return `${Math.floor(minuten / 60)} Std. ${minuten % 60} Min.`;
}

const ISO_DAUER = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

/** Ganze Sekunden, NaN bei Unlesbarem. */
export function sekundenVon(dauer: Dauer): number {
  const teile = ISO_DAUER.exec(dauer);
  if (!teile) {
    return NaN;
  }
  const [tage, stunden, minuten, sekunden] = teile.slice(1).map((teil) => Number(teil ?? 0));
  return Math.round(((tage * 24 + stunden) * 60 + minuten) * 60 + sekunden);
}

/** PT1H57M15S wird zu „117 Min. 15 Sek.“, PT45S zu „45 Sek.“. Unlesbares bleibt unverändert. */
export function formatiereDauer(dauer: Dauer): string {
  const gesamt = sekundenVon(dauer);
  if (Number.isNaN(gesamt)) {
    return dauer;
  }
  const min = Math.floor(gesamt / 60);
  const sek = gesamt % 60;
  if (sek === 0) {
    return `${min} Min.`;
  }
  return min === 0 ? `${sek} Sek.` : `${min} Min. ${sek} Sek.`;
}

/** FSK16 wird zu „FSK 16“. */
export function formatiereAltersfreigabe(altersfreigabe: Altersfreigabe): string {
  return altersfreigabe.replace('FSK', 'FSK ');
}
