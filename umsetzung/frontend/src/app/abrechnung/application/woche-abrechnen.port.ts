import { Tag } from '../../shared/zeit';
import { WochenabrechnungId } from '../domain/auslastung';

export abstract class WocheAbrechnenPort {
  abstract wochenabrechnungErstellen(ersterTag: Tag): Promise<WochenabrechnungId>;
}
