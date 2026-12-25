import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { VorstellungsauslastungHttpAdapter } from './vorstellungsauslastung.http-adapter';

describe('VorstellungsauslastungHttpAdapter', () => {
  it('liest die Auslastung je Vorstellung aus Kartenverkauf', async () => {
    TestBed.configureTestingModule({
      providers: [
        VorstellungsauslastungHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const auslastung = TestBed.inject(
      VorstellungsauslastungHttpAdapter,
    ).vorstellungsauslastungAnzeigen('2027-01-07');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/kartenverkauf/vorstellungsauslastung-anzeigen?ersterTag=2027-01-07')
      .flush([{ vorstellungId: 'v-1', auslastungProzent: 42 }]);
    expect(await auslastung).toEqual(new Map([['v-1', 42]]));
  });
});
