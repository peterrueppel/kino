import { Tag } from '../../shared/zeit';
import { Gesamtablaufplan, SaalId, Tagesablaufplan } from '../domain/ablauf';

export abstract class AblaufplaeneAnsehenPort {
  abstract tagesablaufplanAnzeigen(saalId: SaalId, tag: Tag): Promise<Tagesablaufplan>;
  abstract gesamtablaufplanAnzeigen(tag: Tag): Promise<Gesamtablaufplan>;
}
