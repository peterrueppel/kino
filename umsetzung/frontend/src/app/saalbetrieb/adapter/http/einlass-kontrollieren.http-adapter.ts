import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { EinlassKontrollierenPort } from '../../application/einlass-kontrollieren.port';
import { Einlass, Kartennummer, VorstellungId } from '../../domain/ablauf';
import type { components, paths } from './api';

const EINLASS = '/api/saalbetrieb/einlass-anzeigen' satisfies keyof paths;
const ENTWERTEN = '/api/saalbetrieb/kinokarte/{id}/kinokarte-entwerten' satisfies keyof paths;

@Injectable()
export class EinlassKontrollierenHttpAdapter extends EinlassKontrollierenPort {
  private readonly api = inject(Api);

  einlassAnzeigen(): Promise<readonly Einlass[]> {
    return this.api.hole<components['schemas']['Einlass'][]>(EINLASS);
  }

  kinokarteEntwerten(kartennummer: Kartennummer, vorstellungId: VorstellungId): Promise<void> {
    const request: components['schemas']['KinokarteEntwertenRequest'] = { vorstellungId };
    return this.api.sende(ENTWERTEN, request, kartennummer);
  }
}
