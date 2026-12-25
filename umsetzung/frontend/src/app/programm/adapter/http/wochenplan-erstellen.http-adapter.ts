import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../../shared/api-base-url';
import { FilmAnlegen, WochenplanErstellenPort } from '../../application/wochenplan-erstellen.port';
import { FilmAuswahl, FilmId } from '../../domain/film';
import type { components, operations, paths } from './api';

type FilmAnlegenRequest = components['schemas']['FilmAnlegenRequest'];
type FilmAngelegtAntwort =
  operations['filmAnlegen']['responses'][201]['content']['application/json'];
type FilmAuswahlAntwort = components['schemas']['FilmAuswahl'];

const FILM: keyof paths = '/api/programm/film';
const FILME_ZUR_PLANUNG_ANZEIGEN: keyof paths = '/api/programm/filme-zur-planung-anzeigen';

@Injectable()
export class WochenplanErstellenHttpAdapter extends WochenplanErstellenPort {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async filmAnlegen(command: FilmAnlegen): Promise<FilmId> {
    const request: FilmAnlegenRequest = {
      titel: command.titel,
      laufzeit: command.laufzeit,
      altersfreigabe: command.altersfreigabe,
    };
    const antwort = await firstValueFrom(
      this.http.post<FilmAngelegtAntwort>(this.url(FILM), request),
    );
    return antwort.id as FilmId;
  }

  async filmeZurPlanungAnzeigen(): Promise<readonly FilmAuswahl[]> {
    const antwort = await firstValueFrom(
      this.http.get<FilmAuswahlAntwort[]>(this.url(FILME_ZUR_PLANUNG_ANZEIGEN)),
    );
    return antwort.map((film) => ({ ...film, filmId: film.filmId as FilmId }));
  }

  /** Die Pfade des Vertrags beginnen mit /api, an dessen Stelle das konfigurierte Präfix tritt. */
  private url(pfad: keyof paths): string {
    return this.apiBaseUrl + pfad.replace(/^\/api/, '');
  }
}
