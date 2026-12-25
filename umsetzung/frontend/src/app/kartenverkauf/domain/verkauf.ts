import { Geldbetrag } from '../../shared/geld';
import { Zeitpunkt } from '../../shared/zeit';

export type VorstellungId = string;
export type ReservierungId = string;
export type Auftragsnummer = string;
export type Kartennummer = string;

export type PlatzStatus = 'FREI' | 'RESERVIERT' | 'VERKAUFT';
export type Vertriebsweg = 'ONLINE' | 'KASSE';
export type Zahlungsart = 'UNBAR' | 'BAR';
export type Kartenstatus = 'GUELTIG' | 'ZURUECKGEGEBEN';

export interface Sitzplatz {
  readonly reihe: string;
  readonly nummer: number;
}

export interface PlatzBelegung {
  readonly sitzplatz: Sitzplatz;
  readonly status: PlatzStatus;
}

export interface Belegungsplan {
  readonly vorstellungId: VorstellungId;
  readonly titel: string;
  readonly beginn: Zeitpunkt;
  readonly buchbar: boolean;
  readonly kartenpreis: Geldbetrag;
  readonly plaetze: readonly PlatzBelegung[];
}

export interface KinokarteAnsicht {
  readonly kartennummer: Kartennummer;
  readonly vorstellungId: VorstellungId;
  readonly titel: string;
  readonly beginn: Zeitpunkt;
  readonly sitzplatz: Sitzplatz;
  readonly status: Kartenstatus;
}

/** Nur zur Benutzerführung, durchgesetzt wird INV-3 im Backend. */
export const HOECHSTENS_SITZPLAETZE = 10;
/** Nur zur Anzeige, durchgesetzt wird INV-5 im Backend. */
export const RESERVIERUNG_MINUTEN = 10;

export function istGleich(a: Sitzplatz, b: Sitzplatz): boolean {
  return a.reihe === b.reihe && a.nummer === b.nummer;
}

export function formatiereSitzplatz({ reihe, nummer }: Sitzplatz): string {
  return `Reihe ${reihe}, Platz ${nummer}`;
}

/** Plätze je Reihe, in der gelieferten Reihenfolge von vorne nach hinten. */
export function jeReihe(
  plaetze: readonly PlatzBelegung[],
): readonly { readonly reihe: string; readonly plaetze: readonly PlatzBelegung[] }[] {
  const reihen = new Map<string, PlatzBelegung[]>();
  for (const platz of plaetze) {
    const reihe = reihen.get(platz.sitzplatz.reihe) ?? [];
    reihe.push(platz);
    reihen.set(platz.sitzplatz.reihe, reihe);
  }
  return [...reihen].map(([reihe, inReihe]) => ({ reihe, plaetze: inReihe }));
}
