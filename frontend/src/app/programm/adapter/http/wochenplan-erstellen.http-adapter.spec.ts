import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { WochenplanErstellenHttpAdapter } from './wochenplan-erstellen.http-adapter';

describe('WochenplanErstellenHttpAdapter', () => {
  it('FilmAnlegen: sendet POST /api/programm/film laut Vertrag und liefert die FilmId', async () => {
    TestBed.configureTestingModule({
      providers: [WochenplanErstellenHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    const adapter = TestBed.inject(WochenplanErstellenHttpAdapter);
    const http = TestBed.inject(HttpTestingController);

    const ergebnis = adapter.filmAnlegen({
      titel: 'Pulp Fiction',
      laufzeit: 'PT154M',
      altersfreigabe: 'FSK16',
    });
    const anfrage = http.expectOne('/api/programm/film');
    expect(anfrage.request.method).toBe('POST');
    expect(anfrage.request.body).toEqual({
      titel: 'Pulp Fiction',
      laufzeit: 'PT154M',
      altersfreigabe: 'FSK16',
    });
    anfrage.flush({ id: 'f-1' }, { status: 201, statusText: 'Created' });

    expect(await ergebnis).toBe('f-1');
    http.verify();
  });
});
