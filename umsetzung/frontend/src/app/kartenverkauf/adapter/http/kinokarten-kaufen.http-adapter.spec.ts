import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { KinokartenKaufenHttpAdapter } from './kinokarten-kaufen.http-adapter';

const VORSTELLUNG = '/api/kartenverkauf/vorstellung/v-1';

describe('KinokartenKaufenHttpAdapter', () => {
  let adapter: KinokartenKaufenHttpAdapter;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [KinokartenKaufenHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(KinokartenKaufenHttpAdapter);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  function antworte(method: string, url: string, body: unknown, antwort: object | null): void {
    const anfrage = http.expectOne(url);
    expect(anfrage.request.method).toBe(method);
    expect(anfrage.request.body).toEqual(body);
    anfrage.flush(antwort);
  }

  it('liest Vorstellungen, Belegungsplan, Vorschlag und Kinokarten', async () => {
    const zumVerkauf = adapter.vorstellungenZumVerkaufAnzeigen('2027-01-08');
    antworte(
      'GET',
      '/api/kartenverkauf/vorstellungen-zum-verkauf-anzeigen?tag=2027-01-08',
      null,
      [],
    );
    expect(await zumVerkauf).toEqual([]);

    const plan = adapter.belegungsplanAnzeigen('v-1');
    antworte('GET', `${VORSTELLUNG}/belegungsplan-anzeigen`, null, { titel: 'Pulp Fiction' });
    expect(await plan).toEqual({ titel: 'Pulp Fiction' });

    const vorschlag = adapter.plaetzeVorschlagen('v-1', 2);
    antworte('GET', `${VORSTELLUNG}/plaetze-vorschlagen?anzahl=2`, null, []);
    expect(await vorschlag).toEqual([]);

    const kinokarten = adapter.kinokartenAnzeigen('a-1');
    antworte('GET', '/api/kartenverkauf/kinokarten-anzeigen?auftragsnummer=a-1', null, []);
    expect(await kinokarten).toEqual([]);
  });

  it('reserviert, schließt ab, bricht ab und gibt zurück', async () => {
    const sitzplaetze = [{ reihe: '2', nummer: 1 }];
    const reservierung = adapter.sitzplaetzeReservieren('v-1', sitzplaetze);
    const result = { reservierungId: 'r-1', gueltigBis: '2027-01-04T11:10:00Z' };
    antworte('POST', `${VORSTELLUNG}/sitzplaetze-reservieren`, { sitzplaetze }, { result });
    expect(await reservierung).toEqual(result);

    const basis = { reservierungId: 'r-1', vertriebsweg: 'KASSE', zahlungsart: 'BAR' } as const;
    const ohne = adapter.kaufAbschliessen('v-1', { ...basis, email: undefined });
    antworte('POST', `${VORSTELLUNG}/kauf-abschliessen`, basis, { result: 'a-1' });
    expect(await ohne).toBe('a-1');
    const mit = adapter.kaufAbschliessen('v-1', { ...basis, email: 'b@example.org' });
    const email = { adresse: 'b@example.org' };
    antworte('POST', `${VORSTELLUNG}/kauf-abschliessen`, { ...basis, email }, { result: 'a-2' });
    await mit;

    const abbruch = adapter.kaufAbbrechen('v-1', 'r-1');
    antworte('POST', `${VORSTELLUNG}/kauf-abbrechen`, { reservierungId: 'r-1' }, null);
    await abbruch;

    const command = {
      auftragsnummer: 'a-1',
      kartennummern: ['k-1'],
      vertriebsweg: 'KASSE',
    } as const;
    const rueckgabe = adapter.kinokartenZurueckgeben('v-1', command);
    antworte('POST', `${VORSTELLUNG}/kinokarten-zurueckgeben`, command, null);
    await rueckgabe;
  });
});
