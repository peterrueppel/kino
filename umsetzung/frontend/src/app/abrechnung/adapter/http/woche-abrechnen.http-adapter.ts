import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import { WocheAbrechnenPort } from '../../application/woche-abrechnen.port';
import { WochenabrechnungId } from '../../domain/auslastung';
import type { components, paths } from './api';

const WOCHENABRECHNUNG = '/api/abrechnung/wochenabrechnung' satisfies keyof paths;

@Injectable()
export class WocheAbrechnenHttpAdapter extends WocheAbrechnenPort {
  private readonly api = inject(Api);

  async wochenabrechnungErstellen(ersterTag: Tag): Promise<WochenabrechnungId> {
    const request: components['schemas']['WochenabrechnungErstellenRequest'] = { ersterTag };
    return (await this.api.sende<{ id: string }>(WOCHENABRECHNUNG, request)).id;
  }
}
