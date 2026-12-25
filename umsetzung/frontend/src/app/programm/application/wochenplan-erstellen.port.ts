import { Altersfreigabe, FilmAuswahl, FilmId, Laufzeit } from '../domain/film';

export interface FilmAnlegen {
  readonly titel: string;
  readonly laufzeit: Laufzeit;
  readonly altersfreigabe: Altersfreigabe;
}

export abstract class WochenplanErstellenPort {
  abstract filmAnlegen(command: FilmAnlegen): Promise<FilmId>;

  /** Alle Filme, vom Backend nach Titel sortiert. */
  abstract filmeZurPlanungAnzeigen(): Promise<readonly FilmAuswahl[]>;
}
