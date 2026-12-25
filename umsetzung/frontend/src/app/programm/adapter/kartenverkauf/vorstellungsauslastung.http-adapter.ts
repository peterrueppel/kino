import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import {
  AuslastungJeVorstellung,
  VorstellungsauslastungPort,
} from '../../application/vorstellungsauslastung.port';
import type { components, paths } from './api';

const AUSLASTUNG_ANZEIGEN =
  '/api/kartenverkauf/vorstellungsauslastung-anzeigen' satisfies keyof paths;

/** Fragt den Kontext Kartenverkauf über dessen öffentlichen API-Vertrag. */
@Injectable()
export class VorstellungsauslastungHttpAdapter extends VorstellungsauslastungPort {
  private readonly api = inject(Api);

  async vorstellungsauslastungAnzeigen(ersterTag: Tag): Promise<AuslastungJeVorstellung> {
    const antwort = await this.api.hole<components['schemas']['Vorstellungsauslastung'][]>(
      AUSLASTUNG_ANZEIGEN,
      { ersterTag },
    );
    return new Map(antwort.map((a) => [a.vorstellungId, a.auslastungProzent]));
  }
}
