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

export type Altersfreigabe = 'FSK0' | 'FSK6' | 'FSK12' | 'FSK16' | 'FSK18';

/** Read Model: Vorstellung in der Übersicht der Kasse. */
export interface VorstellungZumVerkauf {
  readonly vorstellungId: VorstellungId;
  readonly titel: string;
  readonly beginn: Zeitpunkt;
  readonly saalName: string;
  readonly altersfreigabe?: Altersfreigabe;
  readonly kartenpreis: Geldbetrag;
  readonly buchbar: boolean;
  /** Ganze Zahl. 0 heißt nichts verkauft, 100 heißt ausgebucht. */
  readonly auslastungProzent: number;
}

export interface ReservierungAnsicht {
  readonly reservierungId: ReservierungId;
  readonly gueltigBis: Zeitpunkt;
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

/** Stufe für die farbliche Darstellung der Auslastung. */
export type Auslastungsstufe = 'unverkauft' | 'frei' | 'voll' | 'ausgebucht';

export function auslastungsstufe(prozent: number): Auslastungsstufe {
  if (prozent <= 0) {
    return 'unverkauft';
  }
  if (prozent < 75) {
    return 'frei';
  }
  return prozent < 100 ? 'voll' : 'ausgebucht';
}

/** FSK16 wird zu „FSK 16“. */
export function formatiereAltersfreigabe(altersfreigabe: Altersfreigabe): string {
  return altersfreigabe.replace('FSK', 'FSK ');
}

export function istGleich(a: Sitzplatz, b: Sitzplatz): boolean {
  return a.reihe === b.reihe && a.nummer === b.nummer;
}

export function formatiereSitzplatz({ reihe, nummer }: Sitzplatz): string {
  return `Reihe ${reihe}, Platz ${nummer}`;
}

const AUFZAEHLUNG = new Intl.ListFormat('de-DE', { type: 'conjunction' });

/** „Reihe 9, Platz 1; Reihe 10, Platz 3, 4 und 5“ */
export function formatiereSitzplaetze(plaetze: readonly Sitzplatz[]): string {
  const reihen = new Map<string, number[]>();
  for (const { reihe, nummer } of plaetze) {
    reihen.set(reihe, [...(reihen.get(reihe) ?? []), nummer]);
  }
  return [...reihen]
    .map(([reihe, nummern]) => {
      const sortiert = nummern.sort((a, b) => a - b).map(String);
      return `Reihe ${reihe}, Platz ${AUFZAEHLUNG.format(sortiert)}`;
    })
    .join('; ');
}

const RUECKGABEFRIST_MS = 60 * 60 * 1000;

/**
 * Nur zur Benutzerführung nach der Uhr des Browsers, durchgesetzt wird INV-10 im Backend. An der Kasse bleibt die Rückgabe
 * möglich: Bar bezahlte Kinokarten einer abgesetzten Vorstellung erstattet sie ohne Frist.
 */
export function rueckgabeAnbieten(beginn: Zeitpunkt, vertriebsweg: Vertriebsweg): boolean {
  return vertriebsweg === 'KASSE' || Date.parse(beginn) - Date.now() > RUECKGABEFRIST_MS;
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
