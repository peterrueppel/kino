import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { FilmId } from '../../domain/film';
import { WochenplanErstellenHttpAdapter } from './wochenplan-erstellen.http-adapter';

describe('WochenplanErstellenHttpAdapter', () => {
  let adapter: WochenplanErstellenHttpAdapter;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WochenplanErstellenHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(WochenplanErstellenHttpAdapter);
    http = TestBed.inject(HttpTestingController);
  });

  it('FilmAnlegen: sendet POST /api/programm/film laut Vertrag und liefert die FilmId', async () => {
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

  it('FilmplakatZuordnen: sendet das Filmplakat laut Vertrag', async () => {
    const filmplakat = { adresse: 'https://filmplakate.example/a.jpg' };
    const ergebnis = adapter.filmplakatZuordnen('f-1' as FilmId, filmplakat);
    const anfrage = http.expectOne('/api/programm/film/f-1/filmplakat-zuordnen');
    expect(anfrage.request.method).toBe('POST');
    expect(anfrage.request.body).toEqual({ filmplakat });
    anfrage.flush(null, { status: 204, statusText: 'No Content' });
    await ergebnis;
    http.verify();
  });

  it('FilmeZurPlanungAnzeigen: liest GET /api/programm/filme-zur-planung-anzeigen in der gelieferten Reihenfolge', async () => {
    const pulpFiction = {
      filmId: 'f-1',
      titel: 'Pulp Fiction',
      laufzeit: 'PT2H34M',
      altersfreigabe: 'FSK16',
      verleihvorgaben: ['mindestens zwei Wochen im größten Saal'],
      werbung: [{ titel: 'Limonade', dauer: 'PT16M' }],
      dauerAlsFilmvorstellung: 'PT3H',
    };
    const casablanca = {
      filmId: 'f-2',
      titel: 'Casablanca',
      laufzeit: 'PT1H42M',
      altersfreigabe: 'FSK6',
      verleihvorgaben: [],
      werbung: [],
      dauerAlsFilmvorstellung: 'PT1H52M',
    };

    const ergebnis = adapter.filmeZurPlanungAnzeigen();
    const anfrage = http.expectOne('/api/programm/filme-zur-planung-anzeigen');
    expect(anfrage.request.method).toBe('GET');
    anfrage.flush([pulpFiction, casablanca]);

    expect(await ergebnis).toEqual([pulpFiction, casablanca]);
    http.verify();
  });
});
