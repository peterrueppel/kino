import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from './api-base-url';

/** Aufrufe laut API-Vertrag. Die Pfade des Vertrags beginnen mit /api, an dessen Stelle das konfigurierte Präfix tritt. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  hole<T>(
    pfad: string,
    params: Readonly<Record<string, string | number>> = {},
    id = '',
  ): Promise<T> {
    return firstValueFrom(this.http.get<T>(this.url(pfad, id), { params }));
  }

  sende<T = void>(pfad: string, body: object | null, id = ''): Promise<T> {
    return firstValueFrom(this.http.post<T>(this.url(pfad, id), body));
  }

  private url(pfad: string, id: string): string {
    return this.apiBaseUrl + pfad.replace(/^\/api/, '').replace('{id}', encodeURIComponent(id));
  }
}
