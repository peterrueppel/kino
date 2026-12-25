import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import {
  FilmAnlegen,
  FilmKorrigieren,
  VorstellungPlanen,
  WochenplanErstellenPort,
} from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, FilmId, Filmplakat, Werbespot } from '../../domain/film';
import { PlanungsAnsicht, SaalAuswahl, VorstellungId, WochenplanId } from '../../domain/wochenplan';
import type { components, operations, paths } from './api';

type Schemas = components['schemas'];
type Angelegt = operations['filmAnlegen']['responses'][201]['content']['application/json'];

const PFADE = {
  film: '/api/programm/film',
  korrigieren: '/api/programm/film/{id}/film-korrigieren',
  verleihvorgabe: '/api/programm/film/{id}/verleihvorgabe-erfassen',
  werbung: '/api/programm/film/{id}/werbung-zuordnen',
  filmplakat: '/api/programm/film/{id}/filmplakat-zuordnen',
  filme: '/api/programm/filme-zur-planung-anzeigen',
  saele: '/api/programm/saele-zur-planung-anzeigen',
  planung: '/api/programm/wochenplanung-anzeigen',
  wochenplan: '/api/programm/wochenplan',
  planen: '/api/programm/wochenplan/{id}/vorstellung-planen',
  zusatzPlanen: '/api/programm/wochenplan/{id}/zusatzvorstellung-planen',
  entfernen: '/api/programm/wochenplan/{id}/vorstellung-entfernen',
  absetzen: '/api/programm/wochenplan/{id}/vorstellung-absetzen',
  freigeben: '/api/programm/wochenplan/{id}/wochenplan-freigeben',
} as const satisfies Record<string, keyof paths>;

@Injectable()
export class WochenplanErstellenHttpAdapter extends WochenplanErstellenPort {
  private readonly api = inject(Api);

  async filmAnlegen({ titel, laufzeit, altersfreigabe }: FilmAnlegen): Promise<FilmId> {
    const request: Schemas['FilmAnlegenRequest'] = { titel, laufzeit, altersfreigabe };
    return (await this.api.sende<Angelegt>(PFADE.film, request)).id as FilmId;
  }

  filmKorrigieren(
    filmId: FilmId,
    { titel, laufzeit, altersfreigabe }: FilmKorrigieren,
  ): Promise<void> {
    const request: Schemas['FilmKorrigierenRequest'] = { titel, laufzeit, altersfreigabe };
    return this.api.sende(PFADE.korrigieren, request, filmId);
  }

  verleihvorgabeErfassen(filmId: FilmId, vorgabe: string): Promise<void> {
    const request: Schemas['VerleihvorgabeErfassenRequest'] = { vorgabe };
    return this.api.sende(PFADE.verleihvorgabe, request, filmId);
  }

  werbungZuordnen(filmId: FilmId, werbung: readonly Werbespot[]): Promise<void> {
    const request: Schemas['WerbungZuordnenRequest'] = { werbung: [...werbung] };
    return this.api.sende(PFADE.werbung, request, filmId);
  }

  filmplakatZuordnen(filmId: FilmId, filmplakat?: Filmplakat): Promise<void> {
    const request: Schemas['FilmplakatZuordnenRequest'] = { filmplakat };
    return this.api.sende(PFADE.filmplakat, request, filmId);
  }

  async filmeZurPlanungAnzeigen(): Promise<readonly FilmAuswahl[]> {
    const antwort = await this.api.hole<Schemas['FilmAuswahl'][]>(PFADE.filme);
    return antwort.map((film) => ({ ...film, filmId: film.filmId as FilmId }));
  }

  saeleZurPlanungAnzeigen(tag: Tag): Promise<readonly SaalAuswahl[]> {
    return this.api.hole<Schemas['SaalAuswahl'][]>(PFADE.saele, { tag });
  }

  async wochenplanungAnzeigen(tag: Tag): Promise<PlanungsAnsicht> {
    const antwort = await this.api.hole<Schemas['PlanungsAnsicht']>(PFADE.planung, { tag });
    return {
      ...antwort,
      eintraege: antwort.eintraege.map((e) => ({ ...e, filmId: e.filmId as FilmId | undefined })),
    };
  }

  async wochenplanAnlegen(ersterTag: Tag): Promise<WochenplanId> {
    const request: Schemas['WochenplanAnlegenRequest'] = { ersterTag };
    return (await this.api.sende<Angelegt>(PFADE.wochenplan, request)).id;
  }

  async vorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId> {
    const request: Schemas['VorstellungPlanenRequest'] = command;
    return (await this.api.sende<{ result: string }>(PFADE.planen, request, wochenplanId)).result;
  }

  async zusatzvorstellungPlanen(
    wochenplanId: WochenplanId,
    command: VorstellungPlanen,
  ): Promise<VorstellungId> {
    const request: Schemas['ZusatzvorstellungPlanenRequest'] = command;
    return (await this.api.sende<{ result: string }>(PFADE.zusatzPlanen, request, wochenplanId))
      .result;
  }

  vorstellungEntfernen(wochenplanId: WochenplanId, vorstellungId: VorstellungId): Promise<void> {
    const request: Schemas['VorstellungEntfernenRequest'] = { vorstellungId };
    return this.api.sende(PFADE.entfernen, request, wochenplanId);
  }

  vorstellungAbsetzen(wochenplanId: WochenplanId, vorstellungId: VorstellungId): Promise<void> {
    const request: Schemas['VorstellungAbsetzenRequest'] = { vorstellungId };
    return this.api.sende(PFADE.absetzen, request, wochenplanId);
  }

  wochenplanFreigeben(wochenplanId: WochenplanId): Promise<void> {
    return this.api.sende(PFADE.freigeben, null, wochenplanId);
  }
}
