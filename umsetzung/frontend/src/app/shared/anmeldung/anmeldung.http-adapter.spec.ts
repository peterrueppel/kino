import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AnmeldungHttpAdapter } from './anmeldung.http-adapter';

describe('AnmeldungHttpAdapter', () => {
  it('sendet ein Formular und verfälscht keine Sonderzeichen', async () => {
    TestBed.configureTestingModule({
      providers: [AnmeldungHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    const passwort = 'a+b&c=d %ü;?/';
    const anmelden = TestBed.inject(AnmeldungHttpAdapter).anmelden('kasse', passwort);

    const { request } = TestBed.inject(HttpTestingController).expectOne('/api/anmeldung');
    expect(request.detectContentTypeHeader()).toContain('application/x-www-form-urlencoded');
    const gesendet = new URLSearchParams(String(request.serializeBody()));
    expect(Object.fromEntries(gesendet)).toEqual({ benutzername: 'kasse', passwort });

    TestBed.inject(HttpTestingController).verify();
    void anmelden;
  });
});
