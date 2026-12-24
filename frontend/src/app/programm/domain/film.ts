export type FilmId = string & { readonly __brand: 'FilmId' };

export type Altersfreigabe = 'FSK0' | 'FSK6' | 'FSK12' | 'FSK16' | 'FSK18';

export const ALTERSFREIGABEN: readonly Altersfreigabe[] = [
  'FSK0',
  'FSK6',
  'FSK12',
  'FSK16',
  'FSK18',
];

/** Dauer nach ISO-8601, z. B. PT154M. */
export type Laufzeit = string;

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

/** 154 wird zu „2 Std. 34 Min.“. */
export function formatiereLaufzeit(minuten: number): string {
  return `${Math.floor(minuten / 60)} Std. ${minuten % 60} Min.`;
}
