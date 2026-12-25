import { Geldbetrag } from '../../shared/geld';
import { Zeitpunkt } from '../../shared/zeit';

export type WochenabrechnungId = string;

export interface Auslastung {
  readonly vorstellungId: string;
  readonly titel: string;
  readonly beginn: Zeitpunkt;
  readonly platzanzahl: number;
  readonly verkaufteKinokarten: number;
  readonly einnahmen: Geldbetrag;
  /** Dezimalzahl mit Punkt, z. B. 13.3 */
  readonly auslastungProzent: string;
  readonly abgesetzt: boolean;
}
