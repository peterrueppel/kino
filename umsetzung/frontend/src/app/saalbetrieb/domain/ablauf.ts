import { Tag, Zeitpunkt } from '../../shared/zeit';

export type SaalId = string;
export type VorstellungId = string;
export type Kartennummer = string;
export type AblaufpunktArt = 'WERBUNG' | 'EISVERKAUF' | 'VERANSTALTUNG';

export interface Ablaufpunkt {
  readonly vorstellungId: VorstellungId;
  readonly art: AblaufpunktArt;
  readonly bezeichnung: string;
  readonly beginn: Zeitpunkt;
  readonly ende: Zeitpunkt;
  readonly sonderveranstaltung: boolean;
}

export interface Tagesablaufplan {
  readonly saalId: SaalId;
  readonly saalName: string;
  readonly tag: Tag;
  readonly ablaufpunkte: readonly Ablaufpunkt[];
}

export interface Gesamtablaufplan {
  readonly tag: Tag;
  readonly saele: readonly Tagesablaufplan[];
}

export interface Veranstaltung {
  readonly vorstellungId: VorstellungId;
  readonly titel: string;
  readonly saalName: string;
  /** Beginn der Vorstellung, also vor Werbung und Eisverkauf. */
  readonly beginn: Zeitpunkt;
}

/** Vorstellungen eines Tages nach Beginn, zur Auswahl beim Einlass. */
export function veranstaltungen(plan: Gesamtablaufplan): readonly Veranstaltung[] {
  return plan.saele
    .flatMap((saal) =>
      saal.ablaufpunkte
        .filter((punkt) => punkt.art === 'VERANSTALTUNG')
        .map((punkt) => ({
          vorstellungId: punkt.vorstellungId,
          titel: punkt.bezeichnung,
          saalName: saal.saalName,
          beginn: saal.ablaufpunkte
            .filter((p) => p.vorstellungId === punkt.vorstellungId)
            .reduce((frueheste, p) => (p.beginn < frueheste ? p.beginn : frueheste), punkt.beginn),
        })),
    )
    .sort((a, b) => a.beginn.localeCompare(b.beginn) || a.saalName.localeCompare(b.saalName));
}
