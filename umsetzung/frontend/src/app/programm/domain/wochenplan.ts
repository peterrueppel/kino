import { Geldbetrag } from '../../shared/geld';
import { Tag, tagVon, Zeitpunkt } from '../../shared/zeit';
import { Altersfreigabe, Dauer, FilmId, Filmplakat, Werbespot } from './film';

export type WochenplanId = string;
export type VorstellungId = string;
export type SaalId = string;

export type Veranstaltungsart =
  | 'FILMVORSTELLUNG'
  | 'KONZERT'
  | 'SCHULVERANSTALTUNG'
  | 'PRESSEVERANSTALTUNG'
  | 'FIRMENVERANSTALTUNG';

export const VERANSTALTUNGSARTEN: Readonly<Record<Veranstaltungsart, string>> = {
  FILMVORSTELLUNG: 'Filmvorstellung',
  KONZERT: 'Konzert',
  SCHULVERANSTALTUNG: 'Schulveranstaltung',
  PRESSEVERANSTALTUNG: 'Presseveranstaltung',
  FIRMENVERANSTALTUNG: 'Firmenveranstaltung',
};

export type Wochenplanstatus = 'ENTWURF' | 'FREIGEGEBEN';
export type Absetzungsgrund = 'KINOMANAGER' | 'SAALUMBAU';

export interface PlanungsEintrag {
  readonly vorstellungId: VorstellungId;
  readonly art: Veranstaltungsart;
  readonly filmId?: FilmId;
  readonly titel: string;
  readonly altersfreigabe?: Altersfreigabe;
  readonly werbung: readonly Werbespot[];
  readonly eisverkauf?: Dauer;
  readonly saalId: SaalId;
  readonly saalName: string;
  readonly beginn: Zeitpunkt;
  readonly ende: Zeitpunkt;
  readonly kartenpreis?: Geldbetrag;
  readonly zusatzvorstellung: boolean;
  readonly absetzungsgrund?: Absetzungsgrund;
}

export interface PlanungsAnsicht {
  readonly wochenplanId: WochenplanId;
  readonly ersterTag: Tag;
  readonly status: Wochenplanstatus;
  readonly offenerErsatz: number;
  readonly eintraege: readonly PlanungsEintrag[];
}

export interface WochenplanEintrag {
  readonly vorstellungId: VorstellungId;
  readonly art: Veranstaltungsart;
  readonly filmId?: FilmId;
  readonly titel: string;
  readonly altersfreigabe?: Altersfreigabe;
  readonly saalName: string;
  readonly beginn: Zeitpunkt;
  readonly ende: Zeitpunkt;
  readonly kartenpreis: Geldbetrag;
  readonly filmplakat?: Filmplakat;
}

export interface WochenplanAnsicht {
  readonly wochenplanId: WochenplanId;
  readonly ersterTag: Tag;
  readonly eintraege: readonly WochenplanEintrag[];
}

export interface SaalAuswahl {
  readonly saalId: SaalId;
  readonly name: string;
  readonly platzanzahl: number;
}

/** INV-7: Einen Kartenpreis haben nur öffentliche Veranstaltungen. */
export function istOeffentlich(art: Veranstaltungsart): boolean {
  return art === 'FILMVORSTELLUNG' || art === 'KONZERT';
}

export interface FilmImWochenplan {
  readonly titel: string;
  readonly altersfreigabe?: Altersfreigabe;
  readonly filmplakat?: Filmplakat;
}

/**
 * Jeder Film einmal, in der Reihenfolge seiner ersten Vorstellung. Weil das Filmplakat beim Planen festgehalten wird, kann es
 * sich unterscheiden: Es zählt das der frühesten Vorstellung, die eines hat. Konzerte nur, wenn sie ein Filmplakat haben.
 */
export function filmeIm(eintraege: readonly WochenplanEintrag[]): readonly FilmImWochenplan[] {
  const filme = new Map<FilmId, FilmImWochenplan>();
  for (const { art, filmId, titel, altersfreigabe, filmplakat } of eintraege) {
    if (!filmId || (art !== 'FILMVORSTELLUNG' && !filmplakat)) {
      continue;
    }
    const bisher = filme.get(filmId);
    filme.set(filmId, {
      ...(bisher ?? { titel, altersfreigabe }),
      filmplakat: bisher?.filmplakat ?? filmplakat,
    });
  }
  return [...filme.values()];
}

/** Einträge je Tag ihres Beginns, in der gelieferten Reihenfolge. */
export function jeTag<T extends { readonly beginn: Zeitpunkt }>(
  eintraege: readonly T[],
): readonly { readonly tag: Tag; readonly eintraege: readonly T[] }[] {
  const tage = new Map<Tag, T[]>();
  for (const eintrag of eintraege) {
    const tag = tagVon(eintrag.beginn);
    tage.set(tag, [...(tage.get(tag) ?? []), eintrag]);
  }
  return [...tage].map(([tag, amTag]) => ({ tag, eintraege: amTag }));
}
