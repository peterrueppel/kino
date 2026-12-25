import { Geldbetrag } from '../../shared/geld';
import { Tag, Zeitpunkt } from '../../shared/zeit';
import {
  Altersfreigabe,
  Dauer,
  FilmAuswahl,
  FilmId,
  Filmplakat,
  Laufzeit,
  Werbespot,
} from '../domain/film';
import {
  PlanungsAnsicht,
  SaalAuswahl,
  SaalId,
  Veranstaltungsart,
  VorstellungId,
  WochenplanId,
} from '../domain/wochenplan';

export interface FilmAnlegen {
  readonly titel: string;
  readonly laufzeit: Laufzeit;
  readonly altersfreigabe: Altersfreigabe;
}

export type FilmKorrigieren = FilmAnlegen;

/** Entweder ein Film oder ein eigener Titel mit Dauer. */
export interface VorstellungPlanen {
  readonly art: Veranstaltungsart;
  readonly saalId: SaalId;
  readonly beginn: Zeitpunkt;
  readonly filmId?: FilmId;
  readonly titel?: string;
  readonly dauer?: Dauer;
  readonly kartenpreis?: Geldbetrag;
}

export abstract class WochenplanErstellenPort {
  abstract filmAnlegen(command: FilmAnlegen): Promise<FilmId>;
  abstract filmKorrigieren(filmId: FilmId, command: FilmKorrigieren): Promise<void>;
  abstract verleihvorgabeErfassen(filmId: FilmId, vorgabe: string): Promise<void>;
  /** Ersetzt die bisherige Werbung. */
  abstract werbungZuordnen(filmId: FilmId, werbung: readonly Werbespot[]): Promise<void>;

  /** Ersetzt das bisherige Filmplakat, ohne Angabe wird es entfernt. */
  abstract filmplakatZuordnen(filmId: FilmId, filmplakat?: Filmplakat): Promise<void>;

  /** Alle Filme, vom Backend nach Titel sortiert. */
  abstract filmeZurPlanungAnzeigen(): Promise<readonly FilmAuswahl[]>;
  abstract saeleZurPlanungAnzeigen(tag: Tag): Promise<readonly SaalAuswahl[]>;
  /** Wochenplan der Kinowoche, zu der der Tag gehört. */
  abstract wochenplanungAnzeigen(tag: Tag): Promise<PlanungsAnsicht>;

  abstract wochenplanAnlegen(ersterTag: Tag): Promise<WochenplanId>;
  abstract vorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId>;
  abstract zusatzvorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId>;
  abstract vorstellungEntfernen(
    wochenplanId: WochenplanId,
    vorstellungId: VorstellungId,
  ): Promise<void>;
  abstract vorstellungAbsetzen(
    wochenplanId: WochenplanId,
    vorstellungId: VorstellungId,
  ): Promise<void>;
  abstract wochenplanFreigeben(wochenplanId: WochenplanId): Promise<void>;
}
