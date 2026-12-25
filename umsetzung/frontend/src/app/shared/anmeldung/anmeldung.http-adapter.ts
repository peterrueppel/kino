import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { Api } from '../api';
import { Anmeldung, AnmeldungPort } from './anmeldung.port';
import type { components, paths } from './api';

const ANMELDUNG = '/api/anmeldung' satisfies keyof paths;
const ABMELDUNG = '/api/abmeldung' satisfies keyof paths;

@Injectable()
export class AnmeldungHttpAdapter extends AnmeldungPort {
  private readonly api = inject(Api);

  anzeigen(): Promise<Anmeldung> {
    return this.api.hole<components['schemas']['Anmeldung']>(ANMELDUNG);
  }

  /** Als Formular, so wie es der Vertrag verlangt. */
  anmelden(benutzername: string, passwort: string): Promise<void> {
    const formular = new HttpParams({ fromObject: { benutzername, passwort } });
    return this.api.sende(ANMELDUNG, formular);
  }

  abmelden(): Promise<void> {
    return this.api.sende(ABMELDUNG, null);
  }
}
