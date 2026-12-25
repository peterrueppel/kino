import { Einlass, Kartennummer, VorstellungId } from '../domain/ablauf';

export abstract class EinlassKontrollierenPort {
  /** Jeder Einlass, der noch nicht zu Ende ist, bis zum Ende des nächsten Tages. */
  abstract einlassAnzeigen(): Promise<readonly Einlass[]>;

  abstract kinokarteEntwerten(
    kartennummer: Kartennummer,
    vorstellungId: VorstellungId,
  ): Promise<void>;
}
