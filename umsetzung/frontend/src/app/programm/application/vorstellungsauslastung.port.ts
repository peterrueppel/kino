import { Tag } from '../../shared/zeit';
import { VorstellungId } from '../domain/wochenplan';

/** Auslastung in Prozent je Vorstellung. Programm kennt keine Verkaufszahlen, sie kommen aus Kartenverkauf. */
export type AuslastungJeVorstellung = ReadonlyMap<VorstellungId, number>;

export abstract class VorstellungsauslastungPort {
  abstract vorstellungsauslastungAnzeigen(ersterTag: Tag): Promise<AuslastungJeVorstellung>;
}
