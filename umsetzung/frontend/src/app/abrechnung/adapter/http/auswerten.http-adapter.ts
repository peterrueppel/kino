import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import { AuswertenPort } from '../../application/auswerten.port';
import { Auslastung } from '../../domain/auslastung';
import type { components, paths } from './api';

const AUSLASTUNG = '/api/abrechnung/auslastung-anzeigen' satisfies keyof paths;

@Injectable()
export class AuswertenHttpAdapter extends AuswertenPort {
  private readonly api = inject(Api);

  auslastungAnzeigen(von: Tag, bis: Tag): Promise<readonly Auslastung[]> {
    return this.api.hole<components['schemas']['Auslastung'][]>(AUSLASTUNG, { von, bis });
  }
}
