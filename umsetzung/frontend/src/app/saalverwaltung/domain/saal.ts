import { Tag } from '../../shared/zeit';

export type SaalId = string;

export interface Reihe {
  readonly bezeichnung: string;
  readonly anzahlPlaetze: number;
}

export interface Saalplan {
  /** Von vorne nach hinten. */
  readonly reihen: readonly Reihe[];
}

export interface Bestuhlung {
  readonly gueltigAb: Tag;
  readonly saalplan: Saalplan;
}

export interface SaalUebersicht {
  readonly saalId: SaalId;
  readonly name: string;
  readonly bestuhlungen: readonly Bestuhlung[];
}

export function platzanzahl(saalplan: Saalplan): number {
  return saalplan.reihen.reduce((summe, reihe) => summe + reihe.anzahlPlaetze, 0);
}

/** Vorschlag für die nächste Reihe: Zahlen und einzelne Buchstaben zählen weiter. */
export function naechsteBezeichnung(bezeichnung: string): string {
  if (/^\d+$/.test(bezeichnung)) {
    return String(Number(bezeichnung) + 1);
  }
  return /^[A-Ya-y]$/.test(bezeichnung) ? String.fromCharCode(bezeichnung.charCodeAt(0) + 1) : '';
}
