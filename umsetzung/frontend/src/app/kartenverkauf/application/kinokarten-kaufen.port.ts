import { Tag } from '../../shared/zeit';
import {
  Auftragsnummer,
  Belegungsplan,
  Kartennummer,
  KinokarteAnsicht,
  ReservierungAnsicht,
  ReservierungId,
  Sitzplatz,
  Vertriebsweg,
  VorstellungId,
  VorstellungZumVerkauf,
  Zahlungsart,
} from '../domain/verkauf';

export interface KaufAbschliessen {
  readonly reservierungId: ReservierungId;
  readonly vertriebsweg: Vertriebsweg;
  readonly zahlungsart: Zahlungsart;
  readonly email: string | undefined;
}

export interface KinokartenZurueckgeben {
  readonly auftragsnummer: Auftragsnummer;
  readonly kartennummern: readonly Kartennummer[];
  readonly vertriebsweg: Vertriebsweg;
}

export abstract class KinokartenKaufenPort {
  /** Leer, wenn es an diesem Tag nichts zu verkaufen gibt. */
  abstract vorstellungenZumVerkaufAnzeigen(tag: Tag): Promise<readonly VorstellungZumVerkauf[]>;
  abstract belegungsplanAnzeigen(vorstellungId: VorstellungId): Promise<Belegungsplan>;
  /** Leer, wenn es keine zusammenhängenden freien Plätze gibt. */
  abstract plaetzeVorschlagen(
    vorstellungId: VorstellungId,
    anzahl: number,
  ): Promise<readonly Sitzplatz[]>;
  abstract sitzplaetzeReservieren(
    vorstellungId: VorstellungId,
    sitzplaetze: readonly Sitzplatz[],
  ): Promise<ReservierungAnsicht>;
  abstract kaufAbschliessen(
    vorstellungId: VorstellungId,
    command: KaufAbschliessen,
  ): Promise<Auftragsnummer>;
  abstract kaufAbbrechen(
    vorstellungId: VorstellungId,
    reservierungId: ReservierungId,
  ): Promise<void>;
  abstract kinokartenAnzeigen(auftragsnummer: Auftragsnummer): Promise<readonly KinokarteAnsicht[]>;
  abstract kinokartenZurueckgeben(
    vorstellungId: VorstellungId,
    command: KinokartenZurueckgeben,
  ): Promise<void>;
}
