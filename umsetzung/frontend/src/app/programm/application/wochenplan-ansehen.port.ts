import { Tag } from '../../shared/zeit';
import { WochenplanAnsicht } from '../domain/wochenplan';

export abstract class WochenplanAnsehenPort {
  /** Freigegebener Wochenplan der Kinowoche, zu der der Tag gehört. */
  abstract wochenplanAnzeigen(tag: Tag): Promise<WochenplanAnsicht>;
}
