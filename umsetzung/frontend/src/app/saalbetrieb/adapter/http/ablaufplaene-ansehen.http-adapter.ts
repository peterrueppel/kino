import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import { AblaufplaeneAnsehenPort } from '../../application/ablaufplaene-ansehen.port';
import { Gesamtablaufplan, SaalId, Tagesablaufplan } from '../../domain/ablauf';
import type { components, paths } from './api';

type Schemas = components['schemas'];

const TAGESABLAUFPLAN = '/api/saalbetrieb/tagesablaufplan-anzeigen' satisfies keyof paths;
const GESAMTABLAUFPLAN = '/api/saalbetrieb/gesamtablaufplan-anzeigen' satisfies keyof paths;

@Injectable()
export class AblaufplaeneAnsehenHttpAdapter extends AblaufplaeneAnsehenPort {
  private readonly api = inject(Api);

  tagesablaufplanAnzeigen(saalId: SaalId, tag: Tag): Promise<Tagesablaufplan> {
    return this.api.hole<Schemas['Tagesablaufplan']>(TAGESABLAUFPLAN, { saalId, tag });
  }

  gesamtablaufplanAnzeigen(tag: Tag): Promise<Gesamtablaufplan> {
    return this.api.hole<Schemas['Gesamtablaufplan']>(GESAMTABLAUFPLAN, { tag });
  }
}
