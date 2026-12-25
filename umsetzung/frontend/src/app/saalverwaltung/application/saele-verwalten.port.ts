import { Tag } from '../../shared/zeit';
import { SaalId, Saalplan, SaalUebersicht } from '../domain/saal';

export interface SaalEinrichten {
  readonly name: string;
  readonly saalplan: Saalplan;
  readonly gueltigAb: Tag;
}

export interface SaalUmbauen {
  readonly saalplan: Saalplan;
  readonly gueltigAb: Tag;
}

export abstract class SaeleVerwaltenPort {
  abstract saalEinrichten(command: SaalEinrichten): Promise<SaalId>;
  abstract saalUmbauen(saalId: SaalId, command: SaalUmbauen): Promise<void>;
  /** Alle Säle, vom Backend nach Name sortiert. */
  abstract saeleAnzeigen(): Promise<readonly SaalUebersicht[]>;
}
