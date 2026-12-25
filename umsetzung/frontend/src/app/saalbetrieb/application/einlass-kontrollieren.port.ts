import { Kartennummer, VorstellungId } from '../domain/ablauf';

export abstract class EinlassKontrollierenPort {
  abstract kinokarteEntwerten(
    kartennummer: Kartennummer,
    vorstellungId: VorstellungId,
  ): Promise<void>;
}
