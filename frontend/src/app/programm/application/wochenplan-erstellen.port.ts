import { Altersfreigabe, FilmId, Laufzeit } from '../domain/film';

export interface FilmAnlegen {
  readonly titel: string;
  readonly laufzeit: Laufzeit;
  readonly altersfreigabe: Altersfreigabe;
}

export abstract class WochenplanErstellenPort {
  abstract filmAnlegen(command: FilmAnlegen): Promise<FilmId>;
}
