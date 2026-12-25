import { Tag } from '../../shared/zeit';
import { Auslastung } from '../domain/auslastung';

export abstract class AuswertenPort {
  /** Beide Tage gehören dazu. */
  abstract auslastungAnzeigen(von: Tag, bis: Tag): Promise<readonly Auslastung[]>;
}
