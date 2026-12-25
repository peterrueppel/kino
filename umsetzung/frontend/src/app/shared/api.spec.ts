import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Api } from './api';

describe('Api', () => {
  it('setzt Kennung und Parameter maskiert ein', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const api = TestBed.inject(Api);

    const antwort = api.hole('/api/a/{id}/b', { anzahl: 2 }, 'x/../y');
    http.expectOne('/api/a/x%2F..%2Fy/b?anzahl=2').flush([1]);
    expect(await antwort).toEqual([1]);
  });
});
