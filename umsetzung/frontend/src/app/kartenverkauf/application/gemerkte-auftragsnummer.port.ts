import { Auftragsnummer } from '../domain/verkauf';

/** Merkt sich die Auftragsnummer eines Kinobesuchers, bis der Tab geschlossen wird. */
export abstract class GemerkteAuftragsnummerPort {
  abstract lesen(): Auftragsnummer | undefined;
  abstract merken(auftragsnummer: Auftragsnummer): void;
  abstract vergessen(): void;
}
