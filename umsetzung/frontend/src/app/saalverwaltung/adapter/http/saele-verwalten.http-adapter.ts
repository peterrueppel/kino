import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import {
  SaalEinrichten,
  SaalUmbauen,
  SaeleVerwaltenPort,
} from '../../application/saele-verwalten.port';
import { SaalId, SaalUebersicht } from '../../domain/saal';
import type { components, paths } from './api';

type Schemas = components['schemas'];

const SAAL = '/api/saalverwaltung/saal' satisfies keyof paths;
const UMBAUEN = '/api/saalverwaltung/saal/{id}/saal-umbauen' satisfies keyof paths;
const ANZEIGEN = '/api/saalverwaltung/saele-anzeigen' satisfies keyof paths;

@Injectable()
export class SaeleVerwaltenHttpAdapter extends SaeleVerwaltenPort {
  private readonly api = inject(Api);

  async saalEinrichten({ name, saalplan, gueltigAb }: SaalEinrichten): Promise<SaalId> {
    const request: Schemas['SaalEinrichtenRequest'] = {
      name,
      saalplan: { reihen: [...saalplan.reihen] },
      gueltigAb,
    };
    return (await this.api.sende<{ id: string }>(SAAL, request)).id;
  }

  saalUmbauen(saalId: SaalId, { saalplan, gueltigAb }: SaalUmbauen): Promise<void> {
    const request: Schemas['SaalUmbauenRequest'] = {
      saalplan: { reihen: [...saalplan.reihen] },
      gueltigAb,
    };
    return this.api.sende(UMBAUEN, request, saalId);
  }

  saeleAnzeigen(): Promise<readonly SaalUebersicht[]> {
    return this.api.hole<Schemas['SaalUebersicht'][]>(ANZEIGEN);
  }
}
