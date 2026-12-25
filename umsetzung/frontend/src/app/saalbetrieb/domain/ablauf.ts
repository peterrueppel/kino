import { Tag, Zeitpunkt } from '../../shared/zeit';

export type SaalId = string;
export type VorstellungId = string;
export type Kartennummer = string;
export type AblaufpunktArt = 'WERBUNG' | 'EISVERKAUF' | 'VERANSTALTUNG';

export interface Ablaufpunkt {
  readonly vorstellungId: VorstellungId;
  readonly art: AblaufpunktArt;
  readonly bezeichnung: string;
  readonly beginn: Zeitpunkt;
  readonly ende: Zeitpunkt;
  readonly sonderveranstaltung: boolean;
}

export interface Tagesablaufplan {
  readonly saalId: SaalId;
  readonly saalName: string;
  readonly tag: Tag;
  readonly ablaufpunkte: readonly Ablaufpunkt[];
}

export interface Gesamtablaufplan {
  readonly tag: Tag;
  readonly saele: readonly Tagesablaufplan[];
}

/** Zeitraum, in dem die Kinokarten einer Vorstellung kontrolliert werden. */
export interface Einlass {
  readonly vorstellungId: VorstellungId;
  readonly titel: string;
  readonly saalName: string;
  readonly vorstellungsbeginn: Zeitpunkt;
  readonly beginn: Zeitpunkt;
  readonly ende: Zeitpunkt;
}

/** Nur für die Auswahl, nach der Uhr des Geräts. Zutritt gibt das Backend. */
export function istOffen(einlass: Einlass, jetzt: number): boolean {
  return Date.parse(einlass.beginn) <= jetzt && jetzt <= Date.parse(einlass.ende);
}

/**
 * Kartennummern bestehen aus Buchstaben, Ziffern und Bindestrichen. Eine Kinokarte mit anderem Inhalt gibt es sicher
 * nicht, etwa bei einem fremden QR-Code mit einer Webadresse. Ob es eine mögliche gibt, weiß nur das Backend.
 */
export function moeglicheKartennummer(text: string): boolean {
  return /^[\p{L}\p{N}-]{1,100}$/u.test(text);
}
