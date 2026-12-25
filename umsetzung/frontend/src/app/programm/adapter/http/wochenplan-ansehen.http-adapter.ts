import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import { WochenplanAnsehenPort } from '../../application/wochenplan-ansehen.port';
import { WochenplanAnsicht } from '../../domain/wochenplan';
import type { components, paths } from './api';

const WOCHENPLAN_ANZEIGEN = '/api/programm/wochenplan-anzeigen' satisfies keyof paths;

@Injectable()
export class WochenplanAnsehenHttpAdapter extends WochenplanAnsehenPort {
  private readonly api = inject(Api);

  wochenplanAnzeigen(tag: Tag): Promise<WochenplanAnsicht> {
    return this.api.hole<components['schemas']['WochenplanAnsicht']>(WOCHENPLAN_ANZEIGEN, { tag });
  }
}
